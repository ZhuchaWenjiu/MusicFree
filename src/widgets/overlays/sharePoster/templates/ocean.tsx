/**
 * 海盐：薄荷蓝绿渐变 + 居中封面 + 深青文字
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

export function oceanTemplate(c: PosterContent): ReactElement {
    const coverSize = 660;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverY = 120;
    const title = textBlock(c.title, {
        fontSize: 60,
        color: '#123B3A',
        maxLines: 2,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 36,
              color: '#3E6B67',
              maxLines: 1,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 28,
              color: '#6E9691',
              maxLines: 1,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: 90,
        width: 900,
        textColor: '#1B5E57',
        translationColor: '#6E9691',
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
                    colors={['#EAF7F4', '#CBE8E4']}
                />
            </Rect>
            <Circle
                cx={180}
                cy={250}
                r={260}
                color="rgba(255, 255, 255, 0.28)"
            />
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 56,
                shadowColor: 'rgba(10, 70, 70, 0.18)',
                placeholderBg: '#CFE6E1',
                placeholderGlyph: '#7FA8A3',
            })}
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            {c.footer?.length ? centerRule('#9BC7C0') : null}
            {footerBlock(c.footer, '#6E9691')}
        </Group>
    );
}
