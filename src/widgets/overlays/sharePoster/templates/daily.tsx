/**
 * 日推卡片：music-rec-card daily 风格，大日期数字 + 装饰引号 + 白卡 + 点状分隔线
 */
import {
    Circle,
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

/** 从页脚日期行（YYYY.MM.DD）取「日」，取不到用今天 */
function dayOfMonth(footer: readonly string[] | undefined): string {
    const match = footer?.find(line => /^\d{4}\.\d{2}\.\d{2}$/.test(line));
    const day = match ? Number(match.slice(8, 10)) : new Date().getDate();
    return String(day).padStart(2, '0');
}

export function dailyTemplate(c: PosterContent): ReactElement {
    const cardX = 48;
    const cardY = 88;
    const cardW = POSTER_WIDTH - cardX * 2;
    const cardH = 1260;
    const coverSize = cardW - 96;
    const coverX = (POSTER_WIDTH - coverSize) / 2;
    const coverY = cardY + 48;
    const day = dayOfMonth(c.footer);

    const title = textBlock(c.title, {
        fontSize: 44,
        color: '#2A2A2A',
        maxLines: 1,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: 28,
              color: '#6B6B6B',
              maxLines: 1,
          })
        : null;
    const dayBlock = textBlock(day, {
        fontSize: 130,
        color: c.palette.main,
        maxLines: 1,
        weight: FontWeight.Bold,
        align: TextAlign.Left,
    });
    const quote = textBlock('”', {
        fontSize: 140,
        color: c.palette.colors[1] ?? c.palette.main,
        maxLines: 1,
        align: TextAlign.Right,
        width: 260,
    });
    const lyric = lyricBlock(c.lyricLines, {
        x: PAD_X,
        width: POSTER_WIDTH - PAD_X * 2,
        textColor: '#4A4A4A',
        translationColor: '#8A8A8A',
        maxTextSize: 32,
        minTextSize: 24,
        gap: 8,
        align: TextAlign.Left,
    });

    const infoY = coverY + coverSize + 28;
    const dayY = infoY + 60;
    const lyricY = dayY + dayBlock.height - 10;
    const cardBottom = cardY + cardH;

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, POSTER_HEIGHT)}
                    colors={[c.palette.main, '#1E1E1E']}
                />
            </Rect>
            <RoundedRect
                x={cardX}
                y={cardY}
                width={cardW}
                height={cardH}
                r={48}
                color="#FDFDFD"
            />
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: 28,
                shadowColor: 'rgba(0, 0, 0, 0.12)',
                placeholderBg: '#E6E2DA',
                placeholderGlyph: '#B0A99C',
            })}
            {drawText(title, PAD_X, infoY)}
            {artist ? drawText(artist, PAD_X, infoY + title.height + 6) : null}
            {drawText(dayBlock, PAD_X, dayY)}
            <Group transform={[{ translateX: POSTER_WIDTH - PAD_X - 260 }]}>
                {drawText(quote, 0, dayY - 30)}
            </Group>
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            <Group>
                {Array.from({ length: 21 }, (_, index) => (
                    <Circle
                        key={index}
                        cx={PAD_X + index * 45}
                        cy={cardBottom - 60}
                        r={3}
                        color="#D8D4CC"
                    />
                ))}
            </Group>
            {c.footer?.length ? centerRule('#FFFFFF') : null}
            {footerBlock(c.footer, 'rgba(255, 255, 255, 0.85)')}
        </Group>
    );
}
