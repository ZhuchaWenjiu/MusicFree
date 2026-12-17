/**
 * 极简：白底左对齐 + 细分割线 + 多行歌词竖条
 */
import {
    FontWeight,
    Group,
    LinearGradient,
    Rect,
    TextAlign,
    vec,
} from '@shopify/react-native-skia';

import { POSTER_HEIGHT, POSTER_WIDTH } from '../layout';

import {
    CONTENT_WIDTH,
    coverBlock,
    drawText,
    footerBlock,
    lyricBlock,
    PAD_X,
    RULE_Y,
    textBlock,
} from './shared';

import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

export function minimalTemplate(c: PosterContent): ReactElement {
    const coverSize = 620;
    const coverX = PAD_X;
    const coverY = 112;
    const title = textBlock(c.title, {
        fontSize: 58,
        color: '#141414',
        maxLines: 2,
        weight: FontWeight.Bold,
        align: TextAlign.Start,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 34,
              color: '#66625B',
              maxLines: 1,
              align: TextAlign.Start,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 28,
              color: '#9A958C',
              maxLines: 1,
              align: TextAlign.Start,
          })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: PAD_X + 28,
        width: 908,
        textColor: '#2A2825',
        translationColor: '#8C877E',
        maxTextSize: 32,
        minTextSize: 24,
        gap: 8,
        align: TextAlign.Start,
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
        y += 40;
        lyricY = y;
    }

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, POSTER_HEIGHT)}
                    colors={['#FFFFFF', '#F6F5F1']}
                />
            </Rect>
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 20,
                shadowColor: 'rgba(0, 0, 0, 0.10)',
                placeholderBg: '#EEECE7',
                placeholderGlyph: '#C9C5BC',
            })}
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric.element ? (
                <Group>
                    <Rect
                        x={PAD_X}
                        y={lyricY + 6}
                        width={6}
                        height={Math.max(lyric.height - 12, 24)}
                        color="#C9A96A"
                    />
                    <Group transform={[{ translateY: lyricY }]}>
                        {lyric.element}
                    </Group>
                </Group>
            ) : null}
            {c.footer?.length ? (
                <Rect
                    x={PAD_X}
                    y={RULE_Y}
                    width={CONTENT_WIDTH}
                    height={2}
                    color="#E4E1DA"
                />
            ) : null}
            {footerBlock(c.footer, '#8F8A80', TextAlign.Start)}
        </Group>
    );
}
