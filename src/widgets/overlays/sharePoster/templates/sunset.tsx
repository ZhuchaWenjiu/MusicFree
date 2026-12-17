/**
 * 日落：暖橙渐变 + 居中封面 + 深棕文字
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

export function sunsetTemplate(c: PosterContent): ReactElement {
    const coverSize = 660;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverY = 120;
    const title = textBlock(c.title, {
        fontSize: 60,
        color: '#3B2318',
        maxLines: 2,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 36,
              color: '#6B4530',
              maxLines: 1,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 28,
              color: '#8C6A50',
              maxLines: 1,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: 90,
        width: 900,
        textColor: '#5A2E1E',
        translationColor: '#8C6248',
        maxTextSize: 34,
        minTextSize: 26,
        gap: 10,
    });

    let y = coverY + coverSize + 68;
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
                    colors={['#FF9A6B', '#FFD7A8']}
                />
            </Rect>
            <Circle
                cx={880}
                cy={240}
                r={240}
                color="rgba(255, 255, 255, 0.16)"
            />
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 50,
                shadowColor: 'rgba(120, 50, 20, 0.25)',
                placeholderBg: '#F3C69D',
                placeholderGlyph: '#B77B52',
            })}
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            {c.footer?.length ? centerRule('rgba(255, 255, 255, 0.35)') : null}
            {footerBlock(c.footer, '#7A5238')}
        </Group>
    );
}
