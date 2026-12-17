/**
 * 黑胶：深色唱片底 + 圆形封面 + 唱片纹
 */
import {
    Circle,
    FontWeight,
    Group,
    RadialGradient,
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

export function vinylTemplate(c: PosterContent): ReactElement {
    const discCx = 540;
    const discCy = 430;
    const discR = 390;
    const coverSize = 480;
    const coverX = discCx - coverSize / 2;
    const coverY = discCy - coverSize / 2;
    const rings = [382, 360, 335, 310, 285, 260];
    const title = textBlock(c.title, {
        fontSize: 58,
        color: '#F5F0E6',
        maxLines: 2,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 36,
              color: '#B7AE9D',
              maxLines: 1,
          })
        : null;
    const album = c.album
        ? textBlock(c.album, {
              fontSize: 28,
              color: '#857D6F',
              maxLines: 1,
          })
        : null;
    const lyric = c.lyric
        ? textBlock(c.lyric, {
              fontSize: 34,
              color: '#D8B878',
              maxLines: 3,
              width: 900,
          })
        : null;
    const translation = c.lyricTranslation
        ? textBlock(c.lyricTranslation, {
              fontSize: 24,
              color: '#8C8578',
              maxLines: 2,
              width: 900,
          })
        : null;

    let y = discCy + discR + 64;
    const titleY = y;
    y += title.height;
    let artistY = 0;
    if (artist) {
        y += 14;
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
        y += 34;
        lyricY = y;
        y += lyric.height;
    }
    let translationY = 0;
    if (translation) {
        y += 8;
        translationY = y;
    }

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <RadialGradient
                    c={vec(discCx, discCy)}
                    r={820}
                    colors={['#242220', '#0B0B0C']}
                />
            </Rect>
            <Circle cx={discCx} cy={discCy} r={discR} color="#1A1918" />
            {rings.map(r => (
                <Circle
                    key={r}
                    cx={discCx}
                    cy={discCy}
                    r={r}
                    style="stroke"
                    strokeWidth={2}
                    color="rgba(255, 255, 255, 0.05)"
                />
            ))}
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: coverSize / 2,
                shadowColor: 'rgba(0, 0, 0, 0.50)',
                placeholderBg: '#2C2A27',
                placeholderGlyph: '#6B655B',
            })}
            {drawText(title, PAD_X, titleY)}
            {artist ? drawText(artist, PAD_X, artistY) : null}
            {album ? drawText(album, PAD_X, albumY) : null}
            {lyric ? drawText(lyric, 90, lyricY) : null}
            {translation ? drawText(translation, 90, translationY) : null}
            {c.footer ? centerRule('rgba(255, 255, 255, 0.12)') : null}
            {footerBlock(c.footer, '#7A7367')}
        </Group>
    );
}
