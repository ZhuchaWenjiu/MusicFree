/**
 * 极简：白底左对齐 + 细分割线 + 歌词竖条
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
    const lyricWidth = 908;
    const lyric = c.lyric
        ? textBlock(c.lyric, {
              fontSize: 34,
              color: '#2A2825',
              maxLines: 3,
              align: TextAlign.Start,
              width: lyricWidth,
          })
        : null;
    const translation = c.lyricTranslation
        ? textBlock(c.lyricTranslation, {
              fontSize: 24,
              color: '#8C877E',
              maxLines: 2,
              align: TextAlign.Start,
              width: lyricWidth,
          })
        : null;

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
    if (lyric) {
        y += 44;
        lyricY = y;
        y += lyric.height;
    }
    let translationY = 0;
    if (translation) {
        y += 10;
        translationY = y;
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
            {lyric ? (
                <Group>
                    <Rect
                        x={PAD_X}
                        y={lyricY + 6}
                        width={6}
                        height={Math.max(lyric.height - 12, 24)}
                        color="#C9A96A"
                    />
                    {drawText(lyric, PAD_X + 28, lyricY)}
                </Group>
            ) : null}
            {translation
                ? drawText(translation, PAD_X + 28, translationY)
                : null}
            {c.footer ? (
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
