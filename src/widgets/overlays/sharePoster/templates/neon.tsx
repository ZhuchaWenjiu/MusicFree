/**
 * 霓虹：近黑底 + 粉青霓虹光圈 + 居中封面
 */
import {
    Circle,
    FontWeight,
    Group,
    LinearGradient,
    Rect,
    vec,
} from '@shopify/react-native-skia';

import { POSTER_HEIGHT, POSTER_WIDTH } from '../layout';

import {
    centerRule,
    coverBlock,
    drawText,
    footerBlock,
    lyricBlock,
    PAD_X,
    textBlock,
} from './shared';

import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

export function neonTemplate(c: PosterContent): ReactElement {
    const coverSize = 620;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverY = 110;
    const coverCenter = coverY + coverSize / 2;
    const title = textBlock(c.title, {
        fontSize: 60,
        color: '#F4F0FF',
        maxLines: 2,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 36,
              color: '#B3ACD0',
              maxLines: 1,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 28,
              color: '#7E76A3',
              maxLines: 1,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: 90,
        width: 900,
        textColor: '#66F0FF',
        translationColor: '#9AA3D8',
        maxTextSize: 34,
        minTextSize: 26,
        gap: 10,
    });

    let y = coverY + coverSize + 72;
    const titleY = y;
    y += title.height;
    let artistY = 0;
    if (artist) {
        y += 16;
        artistY = y;
        y += artist.height;
    }
    let albumY = 0;
    if (album) {
        y += 8;
        albumY = y;
        y += album.height;
    }
    let lyricY = 0;
    if (lyric.element) {
        y += 28;
        lyricY = y;
    }

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, POSTER_HEIGHT)}
                    colors={['#08070F', '#16122A']}
                />
            </Rect>
            <Circle
                cx={860}
                cy={220}
                r={320}
                color="rgba(255, 80, 200, 0.10)"
            />
            <Circle
                cx={180}
                cy={1280}
                r={300}
                color="rgba(80, 240, 255, 0.08)"
            />
            <Circle
                cx={POSTER_WIDTH / 2}
                cy={coverCenter}
                r={340}
                style="stroke"
                strokeWidth={4}
                color="rgba(255, 80, 200, 0.35)"
            />
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 40,
                shadowColor: 'rgba(0, 0, 0, 0.60)',
                placeholderBg: '#1C1830',
                placeholderGlyph: '#5B4F8C',
            })}
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            {c.footer?.length ? centerRule('rgba(102, 240, 255, 0.28)') : null}
            {footerBlock(c.footer, '#7A739C')}
        </Group>
    );
}
