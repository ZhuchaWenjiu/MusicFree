/**
 * 封面氛围：Lyriks Blur 风格，放大模糊的封面铺底 + 压暗 + 白色大字歌词
 */
import {
    Blur,
    FontWeight,
    Group,
    Image as SkiaImage,
    Rect,
    TextAlign,
} from '@shopify/react-native-skia';

import { POSTER_HEIGHT, POSTER_WIDTH } from '../layout';

import {
    coverBlock,
    drawText,
    footerBlock,
    lyricBlock,
    PAD_X,
    textBlock,
} from './shared';

import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

export function blurTemplate(c: PosterContent): ReactElement {
    const title = textBlock(c.title, {
        fontSize: 40,
        color: '#FFFFFF',
        maxLines: 1,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 28,
              color: 'rgba(255, 255, 255, 0.75)',
              maxLines: 1,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: PAD_X,
        width: POSTER_WIDTH - PAD_X * 2,
        textColor: '#FFFFFF',
        translationColor: 'rgba(255, 255, 255, 0.7)',
        maxTextSize: 52,
        minTextSize: 36,
        gap: 18,
        textWeight: FontWeight.Bold,
        align: TextAlign.Left,
    });

    // 歌词区垂直居中（给底部信息留位置）
    const lyricY = Math.max(220, (POSTER_HEIGHT - lyric.height) / 2 - 80);
    const infoY = 1370;
    const miniSize = 132;

    return (
        <Group>
            <Rect
                x={0}
                y={0}
                width={POSTER_WIDTH}
                height={POSTER_HEIGHT}
                color="#191A1C"
            />
            {c.artwork ? (
                <Group>
                    <SkiaImage
                        image={c.artwork}
                        x={-40}
                        y={-40}
                        width={POSTER_WIDTH + 80}
                        height={POSTER_HEIGHT + 80}
                        fit="cover"
                    >
                        <Blur blur={90} />
                    </SkiaImage>
                    <Rect
                        x={0}
                        y={0}
                        width={POSTER_WIDTH}
                        height={POSTER_HEIGHT}
                        color="rgba(0, 0, 0, 0.48)"
                    />
                </Group>
            ) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            {c.artwork ? (
                <Group>
                    {coverBlock({
                        artwork: c.artwork,
                        x: PAD_X,
                        y: infoY,
                        size: miniSize,
                        radius: 20,
                        shadowColor: 'rgba(0, 0, 0, 0.35)',
                        placeholderBg: '#3A3A3A',
                        placeholderGlyph: '#7A7A7A',
                    })}
                    {drawText(title, PAD_X + miniSize + 28, infoY + 24)}
                    {artist
                        ? drawText(
                              artist,
                              PAD_X + miniSize + 28,
                              infoY + 24 + title.height + 8,
                          )
                        : null}
                </Group>
            ) : null}
            {footerBlock(c.footer, 'rgba(255, 255, 255, 0.7)')}
        </Group>
    );
}
