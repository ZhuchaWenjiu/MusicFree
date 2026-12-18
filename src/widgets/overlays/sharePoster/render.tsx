/**
 * 歌曲分享海报渲染：用 Skia 离屏画布按样式生成 2:3 海报并落盘缓存
 *
 * 海报内容取自当前歌曲（封面 / 歌名 / 歌手 / 专辑 / 多行歌词）与页脚；
 * 封面拉取失败或缺失时画占位块，海报仍能生成
 */
import { CachesDirectoryPath, writeFile } from '@dr.pogodin/react-native-fs';
import { drawAsImage, ImageFormat, Skia } from '@shopify/react-native-skia';
import axios from 'axios';

import {
    cleanPosterText,
    MAX_POSTER_LYRIC_LINES,
    POSTER_HEIGHT,
    POSTER_WIDTH,
    posterFileName,
} from './layout';
import { extractCoverPalette } from './paletteSkia';
import { buildPosterElement } from './templates';

import type { PosterLyricLine, PosterProgress, PosterStyle } from './layout';
import type { SkImage } from '@shopify/react-native-skia';

export type { PosterStyle };

export interface SharePosterData {
    title: string;
    artist?: string;
    album?: string;
    artwork?: string;
    /** 选中要显示的歌词行（可按顺序多行） */
    lyricLines?: readonly PosterLyricLine[];
    /** 页脚（日期 / 天气 / 自定义文字，可按行组合；空 = 不显示） */
    footer?: readonly string[];
    /** 打开面板时的播放进度快照（now-playing 主题用） */
    progress?: PosterProgress;
    style?: PosterStyle;
}

/** 封面图下载超时（ms） */
const ARTWORK_TIMEOUT_MS = 8000;
const ARTWORK_UA =
    'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
/** 封面图内存缓存条数：切换样式 / 页脚时不必重复下载同一张封面 */
const ARTWORK_CACHE_LIMIT = 4;

const artworkCache = new Map<string, SkImage | null>();

/** 拉取封面并解码为 SkImage；失败或缺失返回 null，由海报画占位块 */
async function loadArtwork(uri?: string): Promise<SkImage | null> {
    const raw = cleanPosterText(uri);
    if (!raw) {
        return null;
    }
    const url = raw.startsWith('//') ? `https:${raw}` : raw;
    if (artworkCache.has(url)) {
        const cached = artworkCache.get(url) ?? null;
        artworkCache.delete(url);
        artworkCache.set(url, cached);
        return cached;
    }
    let image: SkImage | null = null;
    try {
        const res = await axios.get<ArrayBuffer>(url, {
            responseType: 'arraybuffer',
            timeout: ARTWORK_TIMEOUT_MS,
            headers: { 'User-Agent': ARTWORK_UA },
        });
        if (res.data instanceof ArrayBuffer) {
            const data = Skia.Data.fromBytes(new Uint8Array(res.data));
            image = Skia.Image.MakeImageFromEncoded(data);
        }
    } catch {
        image = null;
    }
    artworkCache.set(url, image);
    if (artworkCache.size > ARTWORK_CACHE_LIMIT) {
        const oldest = artworkCache.keys().next().value;
        if (oldest !== undefined) {
            artworkCache.delete(oldest);
        }
    }
    return image;
}

function cleanLyricLines(
    lines: readonly PosterLyricLine[] | undefined,
): PosterLyricLine[] {
    if (!lines) {
        return [];
    }
    const cleaned: PosterLyricLine[] = [];
    for (const line of lines) {
        const text = cleanPosterText(line.text);
        if (!text) {
            continue;
        }
        cleaned.push({ text, translation: cleanPosterText(line.translation) });
        if (cleaned.length >= MAX_POSTER_LYRIC_LINES) {
            break;
        }
    }
    return cleaned;
}

function cleanFooter(lines: readonly string[] | undefined): string[] {
    return (lines ?? []).flatMap(line => {
        const text = cleanPosterText(line);
        return text ? [text] : [];
    });
}

/** 生成分享海报图片，返回缓存文件路径（JPEG） */
export async function renderSharePoster(
    data: SharePosterData,
): Promise<string> {
    const style: PosterStyle = data.style ?? 'paper';
    const artwork = await loadArtwork(data.artwork);
    const palette = extractCoverPalette(artwork);
    const lyricLines = cleanLyricLines(data.lyricLines);
    const footer = cleanFooter(data.footer);
    const element = buildPosterElement(style, {
        title: cleanPosterText(data.title) ?? '',
        artist: cleanPosterText(data.artist),
        album: cleanPosterText(data.album),
        lyricLines,
        footer,
        artwork,
        palette,
        progress: data.progress,
    });
    const image = await drawAsImage(element, {
        width: POSTER_WIDTH,
        height: POSTER_HEIGHT,
    });
    if (!image) {
        throw new Error('分享海报渲染失败');
    }
    const base64 = image.encodeToBase64(ImageFormat.JPEG, 90);
    if (!base64) {
        throw new Error('分享海报编码失败');
    }
    const path = `${CachesDirectoryPath}/${posterFileName({
        title: data.title,
        artist: data.artist,
        album: data.album,
        artwork: data.artwork,
        lyricLines,
        footer,
        style,
    })}`;
    await writeFile(path, base64, 'base64');
    return path;
}
