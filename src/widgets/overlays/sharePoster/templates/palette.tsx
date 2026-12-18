/**
 * 封面取色：BeatPrints 风格的色带 + 大封面 + 歌词
 */
import {
    FontWeight,
    Group,
    LinearGradient,
    Rect,
    vec,
} from '@shopify/react-native-skia';

import { POSTER_HEIGHT, POSTER_WIDTH } from '../layout';

import {
    centerRule,
    CONTENT_WIDTH,
    coverBlock,
    drawText,
    footerBlock,
    lyricBlock,
    PAD_X,
    textBlock,
} from './shared';

import type { CoverPalette } from '../palette';
import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

/** 色带数量与尺寸（BeatPrints 取 6 色） */
const STRIP_COUNT = 6;
const STRIP_WIDTH = 156;
const STRIP_HEIGHT = 64;
const STRIP_GAP = 8;

function stripColors(palette: CoverPalette): string[] {
    const base = palette.colors.length ? palette.colors : [palette.main];
    return Array.from(
        { length: STRIP_COUNT },
        (_, index) => base[index % base.length] ?? palette.main,
    );
}

export function paletteTemplate(c: PosterContent): ReactElement {
    const coverSize = 720;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverY = 96;
    const strips = stripColors(c.palette);
    const title = textBlock(c.title, {
        fontSize: 56,
        color: '#1F1D1B',
        maxLines: 2,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 34,
              color: '#6B6258',
              maxLines: 1,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 26,
              color: '#948A7E',
              maxLines: 1,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: PAD_X,
        width: CONTENT_WIDTH,
        textColor: '#443C34',
        translationColor: '#8A8074',
        maxTextSize: 30,
        minTextSize: 24,
        gap: 8,
    });

    let y = coverY + coverSize + 22;
    const stripY = y;
    y += STRIP_HEIGHT + 40;
    const titleY = y;
    y += title.height;
    let artistY = 0;
    if (artist) {
        y += 12;
        artistY = y;
        y += artist.height;
    }
    let albumY = 0;
    if (album) {
        y += 6;
        albumY = y;
        y += album.height;
    }
    let lyricY = 0;
    if (lyric.element) {
        y += 26;
        lyricY = y;
    }

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, POSTER_HEIGHT)}
                    colors={['#FBF9F4', '#F0EBE2']}
                />
            </Rect>
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 24,
                shadowColor: 'rgba(40, 32, 22, 0.20)',
                placeholderBg: '#E4DCCE',
                placeholderGlyph: '#B8AA95',
            })}
            <Group>
                {strips.map((color, index) => (
                    <Rect
                        key={index}
                        x={PAD_X + index * (STRIP_WIDTH + STRIP_GAP)}
                        y={stripY}
                        width={STRIP_WIDTH}
                        height={STRIP_HEIGHT}
                        color={color}
                    />
                ))}
            </Group>
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            {c.footer?.length ? centerRule(c.palette.main) : null}
            {footerBlock(c.footer, '#6B6258')}
            <Rect
                x={0}
                y={POSTER_HEIGHT - 40}
                width={POSTER_WIDTH}
                height={40}
                color={c.palette.main}
            />
        </Group>
    );
}
