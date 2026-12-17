/**
 * 胶片：白边相纸 + 居中照片 + 右对齐页脚
 */
import {
    BlurMask,
    FontWeight,
    Group,
    LinearGradient,
    Rect,
    RoundedRect,
    TextAlign,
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

export function filmTemplate(c: PosterContent): ReactElement {
    const frameSize = 740;
    const frameX = (POSTER_WIDTH - frameSize) / 2;
    const frameY = 90;
    const coverSize = 660;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverY = frameY + 40;
    const title = textBlock(c.title, {
        fontSize: 48,
        color: '#2B2722',
        maxLines: 2,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 30,
              color: '#6B655B',
              maxLines: 1,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 26,
              color: '#8C8476',
              maxLines: 1,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: 90,
        width: 900,
        textColor: '#3A342C',
        translationColor: '#8C8476',
        maxTextSize: 30,
        minTextSize: 24,
        gap: 8,
    });

    let y = frameY + frameSize + 56;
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
                    colors={['#F4F0E6', '#EAE4D6']}
                />
            </Rect>
            <RoundedRect
                x={frameX}
                y={frameY + 16}
                width={frameSize}
                height={frameSize}
                r={10}
                color="rgba(60, 50, 30, 0.18)"
            >
                <BlurMask blur={30} style="normal" />
            </RoundedRect>
            <RoundedRect
                x={frameX}
                y={frameY}
                width={frameSize}
                height={frameSize}
                r={10}
                color="#FFFFFF"
            />
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 4,
                shadowColor: 'rgba(0, 0, 0, 0)',
                placeholderBg: '#E6DFCF',
                placeholderGlyph: '#B9AC95',
            })}
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            {c.footer?.length ? centerRule('#D8CFBD') : null}
            {footerBlock(c.footer, '#8C8476', TextAlign.End)}
        </Group>
    );
}
