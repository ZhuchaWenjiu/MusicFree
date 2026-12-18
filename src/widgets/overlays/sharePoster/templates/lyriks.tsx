/**
 * Lyriks 卡片布局（按源项目常量缩放）：
 * 源画布 400×500 → 本海报 1080×1620（以宽度 2.7 倍缩放，纵向留白更多）
 * padding 24→64.8，迷你封面 56→151，标题 18→48.6，歌词 24→64.8
 */
import {
    Blur,
    FontWeight,
    Group,
    Image as SkiaImage,
    LinearGradient,
    Rect,
    TextAlign,
    vec,
} from '@shopify/react-native-skia';

import { POSTER_HEIGHT, POSTER_WIDTH } from '../layout';
import { lyriksBackground } from '../lyriksThemes';

import {
    coverBlock,
    drawText,
    footerBlock,
    lyricBlock,
    textBlock,
} from './shared';

import type { LyriksThemeId } from '../lyriksThemes';
import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

/** 源项目缩放系数：1080 / 400 = 2.7 */
const SCALE = 2.7;
const PAD = 24 * SCALE;
const MINI_COVER = 56 * SCALE;
const TITLE_SIZE = 18 * SCALE;
const ARTIST_SIZE = 16 * SCALE;
const WATERMARK_SIZE = 12 * SCALE;
const LYRIC_SIZE = 24 * SCALE;
/** 源项目全卡统一叠层 rgba(0,0,0,0.45) */
const OVERLAY = 'rgba(0, 0, 0, 0.45)';

export function lyriksTemplate(
    id: LyriksThemeId,
    c: PosterContent,
    customColor?: string,
): ReactElement {
    const bg = lyriksBackground(id, c.palette, customColor);
    const title = textBlock(c.title, {
        fontSize: TITLE_SIZE,
        color: '#FFFFFF',
        maxLines: 1,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: ARTIST_SIZE,
              color: 'rgba(255, 255, 255, 0.7)',
              maxLines: 1,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: PAD,
        width: POSTER_WIDTH - PAD * 2,
        textColor: '#FFFFFF',
        translationColor: 'rgba(255, 255, 255, 0.7)',
        maxTextSize: LYRIC_SIZE,
        minTextSize: 30,
        gap: 18,
        textWeight: FontWeight.Bold,
        align: TextAlign.Left,
    });

    // 源项目 infoPosition 默认 top；曲目信息在顶部，歌词垂直居中
    const infoY = PAD;
    const lyricY = Math.max(
        infoY + MINI_COVER + 80,
        (POSTER_HEIGHT - lyric.height) / 2 - 40,
    );
    const watermark = textBlock('kloo.me/lyriks', {
        fontSize: WATERMARK_SIZE,
        color: 'rgba(255, 255, 255, 0.3)',
        maxLines: 1,
        align: TextAlign.Right,
    });

    return (
        <Group>
            <Rect
                x={0}
                y={0}
                width={POSTER_WIDTH}
                height={POSTER_HEIGHT}
                color={bg.colors[0] ?? '#1a1a1a'}
            >
                {bg.colors.length > 1 ? (
                    <LinearGradient
                        start={vec(
                            0,
                            bg.direction === 'vertical' ? POSTER_HEIGHT : 0,
                        )}
                        end={
                            bg.direction === 'diagonal'
                                ? vec(POSTER_WIDTH, POSTER_HEIGHT)
                                : vec(0, 0)
                        }
                        colors={bg.colors}
                    />
                ) : null}
            </Rect>
            {bg.blurArtwork && c.artwork ? (
                <SkiaImage
                    image={c.artwork}
                    x={0}
                    y={0}
                    width={POSTER_WIDTH}
                    height={POSTER_HEIGHT}
                    fit="cover"
                >
                    <Blur blur={20 * SCALE} />
                </SkiaImage>
            ) : null}
            <Rect
                x={0}
                y={0}
                width={POSTER_WIDTH}
                height={POSTER_HEIGHT}
                color={OVERLAY}
            />
            {c.artwork ? (
                <Group>
                    {coverBlock({
                        artwork: c.artwork,
                        x: PAD,
                        y: infoY,
                        size: MINI_COVER,
                        radius: 6 * SCALE,
                        shadowColor: 'rgba(0, 0, 0, 0.3)',
                        placeholderBg: '#3A3A3A',
                        placeholderGlyph: '#7A7A7A',
                    })}
                    {drawText(title, PAD + MINI_COVER + 12 * SCALE, infoY + 10)}
                    {artist
                        ? drawText(
                              artist,
                              PAD + MINI_COVER + 12 * SCALE,
                              infoY + 10 + title.height + 8,
                          )
                        : null}
                </Group>
            ) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            {footerBlock(c.footer, 'rgba(255, 255, 255, 0.8)')}
            <Group transform={[{ translateX: POSTER_WIDTH - PAD - 300 }]}>
                {drawText(
                    watermark,
                    0,
                    POSTER_HEIGHT - 8 * SCALE - WATERMARK_SIZE,
                )}
            </Group>
        </Group>
    );
}
