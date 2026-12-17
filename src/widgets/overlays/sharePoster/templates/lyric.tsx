/**
 * 歌词卡：歌词大字为视觉主体，封面缩小放在下方；无歌词时以歌名为主
 */
import {
    FontWeight,
    Group,
    LinearGradient,
    Paragraph,
    Rect,
    TextAlign,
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

import type { CoverOptions, PosterContent } from './shared';
import type { ReactElement } from 'react';

export function lyricTemplate(c: PosterContent): ReactElement {
    const coverSize = 240;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverOptions: CoverOptions = {
        artwork: c.artwork,
        x: coverX,
        y: 0,
        size: coverSize,
        radius: 32,
        shadowColor: 'rgba(60, 45, 20, 0.22)',
        placeholderBg: '#E2D7C2',
        placeholderGlyph: '#B5A78C',
    };

    let body: ReactElement;
    if (c.lyric) {
        const lyric = textBlock(c.lyric, {
            fontSize: 52,
            color: '#2B2620',
            maxLines: 4,
            weight: FontWeight.SemiBold,
            width: 920,
            heightMultiplier: 1.25,
        });
        const translation = c.lyricTranslation
            ? textBlock(c.lyricTranslation, {
                  fontSize: 30,
                  color: '#7D7364',
                  maxLines: 3,
                  width: 900,
                  heightMultiplier: 1.25,
              })
            : null;
        const quote = textBlock('“', {
            fontSize: 180,
            color: '#D8C7A8',
            maxLines: 1,
            width: 300,
            align: TextAlign.Start,
        });
        const lyricY = 310;
        let y = lyricY + lyric.height;
        let translationY = 0;
        if (translation) {
            y += 20;
            translationY = y;
            y += translation.height;
        }
        const coverY = Math.max(y + 56, 860);
        const title = textBlock(c.title, {
            fontSize: 38,
            color: '#2B2620',
            maxLines: 1,
            weight: FontWeight.Bold,
        });
        const sub = [c.artist, c.album].filter(Boolean).join(' · ');
        const subBlock = sub
            ? textBlock(sub, {
                  fontSize: 28,
                  color: '#7D7364',
                  maxLines: 1,
              })
            : null;
        const titleY = coverY + coverSize + 30;
        const subY = titleY + title.height + 6;
        body = (
            <Group>
                <Paragraph
                    paragraph={quote.paragraph}
                    x={PAD_X}
                    y={40}
                    width={quote.width}
                />
                {drawText(lyric, 80, lyricY)}
                {translation ? drawText(translation, 90, translationY) : null}
                {coverBlock({ ...coverOptions, y: coverY })}
                {drawText(title, PAD_X, titleY)}
                {subBlock ? drawText(subBlock, PAD_X, subY) : null}
            </Group>
        );
    } else {
        const title = textBlock(c.title, {
            fontSize: 68,
            color: '#2B2620',
            maxLines: 4,
            weight: FontWeight.Bold,
            width: 920,
            heightMultiplier: 1.2,
        });
        const sub = [c.artist, c.album].filter(Boolean).join(' · ');
        const subBlock = sub
            ? textBlock(sub, {
                  fontSize: 34,
                  color: '#7D7364',
                  maxLines: 2,
              })
            : null;
        const titleY = 360;
        let y = titleY + title.height;
        let subY = 0;
        if (subBlock) {
            y += 28;
            subY = y;
            y += subBlock.height;
        }
        const coverY = Math.max(y + 60, 880);
        body = (
            <Group>
                {drawText(title, 80, titleY)}
                {subBlock ? drawText(subBlock, PAD_X, subY) : null}
                {coverBlock({ ...coverOptions, y: coverY })}
            </Group>
        );
    }

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, POSTER_HEIGHT)}
                    colors={['#F8F2E8', '#EADDC8']}
                />
            </Rect>
            {body}
            {c.footer ? centerRule('#D5C6AB') : null}
            {footerBlock(c.footer, '#9B8F7A')}
        </Group>
    );
}
