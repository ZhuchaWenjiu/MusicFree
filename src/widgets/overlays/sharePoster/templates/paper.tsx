/**
 * 暖纸：浅色纸张底 + 居中封面 + 歌词引文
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
    coverBlock,
    drawText,
    footerBlock,
    PAD_X,
    textBlock,
} from './shared';

import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

export function paperTemplate(c: PosterContent): ReactElement {
    const coverSize = 680;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverY = 108;
    const title = textBlock(c.title, {
        fontSize: 60,
        color: '#1F1B15',
        maxLines: 2,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 38,
              color: '#5E5548',
              maxLines: 1,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 30,
              color: '#9A8F7C',
              maxLines: 1,
          })
        : null;
    const lyric = c.lyric
        ? textBlock(c.lyric, {
              fontSize: 36,
              color: '#4C4336',
              maxLines: 3,
              width: 900,
          })
        : null;
    const translation = c.lyricTranslation
        ? textBlock(c.lyricTranslation, {
              fontSize: 26,
              color: '#8C8170',
              maxLines: 2,
              width: 900,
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
        y += 10;
        albumY = y;
        y += album.height;
    }
    let lyricY = 0;
    if (lyric) {
        y += 34;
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
                    colors={['#FAF7F0', '#EEE6D8']}
                />
            </Rect>
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 52,
                shadowColor: 'rgba(43, 35, 22, 0.20)',
                placeholderBg: '#E9E0D0',
                placeholderGlyph: '#C3B59C',
            })}
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric ? drawText(lyric, 90, lyricY) : null}
            {translation ? drawText(translation, 90, translationY) : null}
            {c.footer ? centerRule('#D8CDBA') : null}
            {footerBlock(c.footer, '#A09684')}
        </Group>
    );
}
