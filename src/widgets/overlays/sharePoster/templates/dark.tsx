/**
 * 暗夜：深色底 + 暖色多行歌词 + 柔和光斑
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

export function darkTemplate(c: PosterContent): ReactElement {
    const coverSize = 640;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverY = 120;
    const title = textBlock(c.title, {
        fontSize: 62,
        color: '#FFFFFF',
        maxLines: 2,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 38,
              color: '#C3C9D6',
              maxLines: 1,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 30,
              color: '#7F8798',
              maxLines: 1,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: 90,
        width: 900,
        textColor: '#E8C98D',
        translationColor: '#8E95A5',
        maxTextSize: 34,
        minTextSize: 26,
        gap: 10,
    });

    let y = coverY + coverSize + 70;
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
        y += 10;
        albumY = y;
        y += album.height;
    }
    let lyricY = 0;
    if (lyric.element) {
        y += 30;
        lyricY = y;
    }

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, POSTER_HEIGHT)}
                    colors={['#111319', '#1E2230']}
                />
            </Rect>
            <Circle cx={900} cy={220} r={300} color="rgba(240,190,120,0.07)" />
            <Circle cx={140} cy={1320} r={280} color="rgba(120,160,240,0.06)" />
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 44,
                shadowColor: 'rgba(0, 0, 0, 0.45)',
                placeholderBg: '#2B3040',
                placeholderGlyph: '#5D6B8A',
            })}
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            {c.footer?.length ? centerRule('rgba(255, 255, 255, 0.14)') : null}
            {footerBlock(c.footer, '#6F7688')}
        </Group>
    );
}
