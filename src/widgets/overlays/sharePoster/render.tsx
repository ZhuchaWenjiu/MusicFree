/**
 * 歌曲分享海报渲染：用 Skia 离屏画布生成 2:3 海报并落盘缓存
 *
 * 海报内容取自当前歌曲（封面 / 歌名 / 歌手 / 专辑），不再是固定宣传图；
 * 封面拉取失败或缺失时画占位块，海报仍能生成
 */
import { CachesDirectoryPath, writeFile } from '@dr.pogodin/react-native-fs';
import {
    BlurMask,
    drawAsImage,
    FontWeight,
    Group,
    Image as SkiaImage,
    ImageFormat,
    LinearGradient,
    Paragraph,
    Rect,
    RoundedRect,
    Skia,
    TextAlign,
    vec,
} from '@shopify/react-native-skia';
import axios from 'axios';

import {
    cleanPosterText,
    POSTER_HEIGHT,
    POSTER_WIDTH,
    posterFileName,
} from './layout';

import type { SkImage, SkParagraph } from '@shopify/react-native-skia';

export interface SharePosterData {
    title: string;
    artist?: string;
    album?: string;
    artwork?: string;
}

/** 海报内边距（px） */
const PAD_X = 72;
const CONTENT_WIDTH = POSTER_WIDTH - PAD_X * 2;
/** 封面方块（px）：居中，上方留白 */
const COVER_SIZE = 720;
const COVER_X = (POSTER_WIDTH - COVER_SIZE) / 2;
const COVER_Y = 132;
const COVER_RADIUS = 56;
/** 封面与歌名之间的留白 */
const COVER_TEXT_GAP = 84;
const TITLE_ARTIST_GAP = 18;
const ARTIST_ALBUM_GAP = 12;
/** 底部落款（px） */
const BRAND_Y = 1464;
const BRAND_URL_Y = 1530;
const BRAND_RULE_Y = BRAND_Y - 44;
/** 封面图下载超时（ms） */
const ARTWORK_TIMEOUT_MS = 8000;
const ARTWORK_UA =
    'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

/** 海报配色：固定暖色纸张底，不随 App 主题变化 */
const COLORS = {
    bgTop: '#FAF7F0',
    bgBottom: '#EEE6D8',
    title: '#1F1B15',
    artist: '#5E5548',
    album: '#9A8F7C',
    brand: '#2A241C',
    brandUrl: '#A09684',
    divider: '#D8CDBA',
    coverShadow: 'rgba(43, 35, 22, 0.20)',
    placeholderBg: '#E9E0D0',
    placeholderGlyph: '#C3B59C',
};

function buildParagraph(
    text: string,
    fontSize: number,
    color: string,
    maxLines: number,
    weight?: FontWeight,
): SkParagraph {
    const paragraph = Skia.ParagraphBuilder.Make({
        maxLines,
        ellipsis: '…',
        textAlign: TextAlign.Center,
    })
        .pushStyle({
            color: Skia.Color(color),
            fontSize,
            fontStyle: weight === undefined ? undefined : { weight },
        })
        .addText(text)
        .pop()
        .build();
    paragraph.layout(CONTENT_WIDTH);
    return paragraph;
}

/** 拉取封面并解码为 SkImage；失败或缺失返回 null，由海报画占位块 */
async function loadArtwork(uri?: string): Promise<SkImage | null> {
    const url = cleanPosterText(uri);
    if (!url) {
        return null;
    }
    try {
        const res = await axios.get<ArrayBuffer>(
            url.startsWith('//') ? `https:${url}` : url,
            {
                responseType: 'arraybuffer',
                timeout: ARTWORK_TIMEOUT_MS,
                headers: { 'User-Agent': ARTWORK_UA },
            },
        );
        const bytes =
            res.data instanceof ArrayBuffer ? new Uint8Array(res.data) : null;
        if (!bytes) {
            return null;
        }
        const data = Skia.Data.fromBytes(bytes);
        return Skia.Image.MakeImageFromEncoded(data);
    } catch {
        return null;
    }
}

function buildPosterElement(data: SharePosterData, artwork: SkImage | null) {
    const title = cleanPosterText(data.title) ?? '';
    const artist = cleanPosterText(data.artist);
    const album = cleanPosterText(data.album);

    const titleParagraph = buildParagraph(
        title,
        64,
        COLORS.title,
        2,
        FontWeight.Bold,
    );
    const artistParagraph = artist
        ? buildParagraph(artist, 40, COLORS.artist, 1)
        : null;
    const albumParagraph = album
        ? buildParagraph(album, 32, COLORS.album, 1)
        : null;
    const brandParagraph = buildParagraph(
        'MusicFree',
        46,
        COLORS.brand,
        1,
        FontWeight.Bold,
    );
    const brandUrlParagraph = buildParagraph(
        'musicfree.catcat.work',
        26,
        COLORS.brandUrl,
        1,
    );

    // 正文从封面下方开始纵向排布；各段高度由 Skia 实测，缺省段不占位
    let y = COVER_Y + COVER_SIZE + COVER_TEXT_GAP;
    const titleY = y;
    y += titleParagraph.getHeight();
    let artistY = 0;
    if (artistParagraph) {
        y += TITLE_ARTIST_GAP;
        artistY = y;
        y += artistParagraph.getHeight();
    }
    let albumY = 0;
    if (albumParagraph) {
        y += ARTIST_ALBUM_GAP;
        albumY = y;
    }

    const placeholderParagraph = buildParagraph(
        '♪',
        300,
        COLORS.placeholderGlyph,
        1,
    );
    const placeholderY =
        COVER_Y + (COVER_SIZE - placeholderParagraph.getHeight()) / 2;

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, POSTER_HEIGHT)}
                    colors={[COLORS.bgTop, COLORS.bgBottom]}
                />
            </Rect>
            <RoundedRect
                x={COVER_X}
                y={COVER_Y + 18}
                width={COVER_SIZE}
                height={COVER_SIZE}
                r={COVER_RADIUS}
                color={COLORS.coverShadow}
            >
                <BlurMask blur={30} style="normal" />
            </RoundedRect>
            {artwork ? (
                <Group
                    clip={Skia.RRectXY(
                        Skia.XYWHRect(COVER_X, COVER_Y, COVER_SIZE, COVER_SIZE),
                        COVER_RADIUS,
                        COVER_RADIUS,
                    )}
                >
                    <SkiaImage
                        image={artwork}
                        x={COVER_X}
                        y={COVER_Y}
                        width={COVER_SIZE}
                        height={COVER_SIZE}
                        fit="cover"
                    />
                </Group>
            ) : (
                <Group>
                    <RoundedRect
                        x={COVER_X}
                        y={COVER_Y}
                        width={COVER_SIZE}
                        height={COVER_SIZE}
                        r={COVER_RADIUS}
                        color={COLORS.placeholderBg}
                    />
                    <Paragraph
                        paragraph={placeholderParagraph}
                        x={PAD_X}
                        y={placeholderY}
                        width={CONTENT_WIDTH}
                    />
                </Group>
            )}
            <Paragraph
                paragraph={titleParagraph}
                x={PAD_X}
                y={titleY}
                width={CONTENT_WIDTH}
            />
            {artistParagraph ? (
                <Paragraph
                    paragraph={artistParagraph}
                    x={PAD_X}
                    y={artistY}
                    width={CONTENT_WIDTH}
                />
            ) : null}
            {albumParagraph ? (
                <Paragraph
                    paragraph={albumParagraph}
                    x={PAD_X}
                    y={albumY}
                    width={CONTENT_WIDTH}
                />
            ) : null}
            <RoundedRect
                x={POSTER_WIDTH / 2 - 36}
                y={BRAND_RULE_Y}
                width={72}
                height={4}
                r={2}
                color={COLORS.divider}
            />
            <Paragraph
                paragraph={brandParagraph}
                x={PAD_X}
                y={BRAND_Y}
                width={CONTENT_WIDTH}
            />
            <Paragraph
                paragraph={brandUrlParagraph}
                x={PAD_X}
                y={BRAND_URL_Y}
                width={CONTENT_WIDTH}
            />
        </Group>
    );
}

/** 生成分享海报图片，返回缓存文件路径（JPEG） */
export async function renderSharePoster(
    data: SharePosterData,
): Promise<string> {
    const artwork = await loadArtwork(data.artwork);
    const image = await drawAsImage(buildPosterElement(data, artwork), {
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
    const path = `${CachesDirectoryPath}/${posterFileName(data)}`;
    await writeFile(path, base64, 'base64');
    return path;
}
