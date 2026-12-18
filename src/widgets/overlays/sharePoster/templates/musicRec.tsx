/**
 * music-rec-card 复刻：4 个 mode（daily / card / lyric / now-playing）
 * 按源项目 CardLayout 常量：width=1000, margin_side=40, margin_top=40, inner_pad=40
 * 源画布 1000×1964 → 本海报 1080 宽（scale=1.08），高度按 2:3 适配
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
import { blend, scaleColor, yiq } from '../themeUtils';

import {
    coverBlock,
    drawText,
    footerBlock,
    lyricBlock,
    textBlock,
} from './shared';

import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

export type MusicRecMode = 'daily' | 'card' | 'lyric' | 'now-playing';

export const MUSIC_REC_MODES: readonly MusicRecMode[] = [
    'daily',
    'card',
    'lyric',
    'now-playing',
];

const SCALE = POSTER_WIDTH / 1000;
const px = (value: number) => value * SCALE;
/** 默认色值（renderer.py CardStyle） */
const C_MAIN = '#2A2A2A';
const C_SUB = '#555555';
const C_QUOTE = '#4A4A4A';
const C_FOOTER = '#555555';
const CARD_BG = '#FDFDFD';

/** 月份色（按源项目规则）：背景亮度 >140 → 主色×0.6，否则 ×1.8 */
function monthColor(theme: string): string {
    return yiq(theme) > 140 ? scaleColor(theme, 0.6) : scaleColor(theme, 1.8);
}

/** 引号色：背景亮度 >150 → blend(theme, white, 0.2)，否则 blend(theme, white, 0.6) */
function decoColor(theme: string): string {
    return yiq(theme) > 150
        ? blend(theme, '#FFFFFF', 0.2)
        : blend(theme, '#FFFFFF', 0.6);
}

function dotLine(y: number, color: string): ReactElement {
    const dots = [];
    for (let x = px(80); x <= px(920); x += px(20)) {
        dots.push(<Circle key={x} cx={x} cy={y} r={px(2)} color={color} />);
    }
    return <Group>{dots}</Group>;
}

export function musicRecTemplate(
    mode: MusicRecMode,
    c: PosterContent,
): ReactElement {
    const theme = c.palette.main;
    const cardX = px(40);
    const cardY = px(40);
    const cardW = POSTER_WIDTH - cardX * 2;
    const cardH = POSTER_HEIGHT - cardY - px(90);
    const coverSize = px(840);
    const coverX = px(80);
    const coverY = px(80);
    const headerY = px(950) * (cardH / px(1834));

    const title = textBlock(c.title, {
        fontSize: px(44),
        color: C_MAIN,
        maxLines: 1,
        weight: FontWeight.Bold,
    });
    const artist = c.artist
        ? textBlock(c.artist, { fontSize: px(26), color: C_SUB, maxLines: 1 })
        : null;
    const lyric = lyricBlock(c.lyricLines, {
        x: px(80),
        width: px(840),
        textColor: C_QUOTE,
        translationColor: C_SUB,
        maxTextSize: px(34),
        minTextSize: px(24),
        gap: px(10),
        align: TextAlign.Left,
    });
    const day = (() => {
        const match = c.footer?.find(line =>
            /^\d{4}\.\d{2}\.\d{2}$/.test(line),
        );
        return match
            ? match.slice(8, 10)
            : String(new Date().getDate()).padStart(2, '0');
    })();
    const monthBlock = textBlock(
        new Date().toLocaleString('en', { month: 'short' }).toUpperCase(),
        {
            fontSize: px(40),
            color: monthColor(theme),
            maxLines: 1,
            weight: FontWeight.Medium,
            align: TextAlign.Left,
        },
    );
    const dayBlock = textBlock(day, {
        fontSize: px(90),
        color: C_MAIN,
        maxLines: 1,
        weight: FontWeight.Medium,
        align: TextAlign.Left,
    });
    const quote = textBlock('”', {
        fontSize: px(100),
        color: decoColor(theme),
        maxLines: 1,
        align: TextAlign.Right,
        width: px(120),
    });

    const showMiddle = mode === 'daily' || mode === 'lyric';
    const middleY = headerY + (title.height + (artist?.height ?? 0)) + px(70);
    const footerY = POSTER_HEIGHT - px(120);

    return (
        <Group>
            <Rect x={0} y={0} width={POSTER_WIDTH} height={POSTER_HEIGHT}>
                <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, POSTER_HEIGHT)}
                    colors={[theme, '#1E1E1E']}
                />
            </Rect>
            <RoundedRect
                x={cardX}
                y={cardY}
                width={cardW}
                height={cardH}
                r={px(40)}
                color={CARD_BG}
            />
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: px(30),
                shadowColor: 'rgba(0, 0, 0, 0.10)',
                placeholderBg: '#E6E2DA',
                placeholderGlyph: '#B0A99C',
            })}
            {drawText(title, coverX, headerY)}
            {artist
                ? drawText(artist, coverX, headerY + title.height + px(15))
                : null}
            {showMiddle ? (
                <Group>
                    {dotLine(middleY - px(20), C_SUB)}
                    {mode === 'daily' ? (
                        <Group>
                            {drawText(monthBlock, px(100), middleY)}
                            {drawText(
                                dayBlock,
                                px(100),
                                middleY + monthBlock.height + px(10),
                            )}
                        </Group>
                    ) : null}
                    {lyric.element ? (
                        <Group transform={[{ translateY: middleY + px(50) }]}>
                            {lyric.element}
                        </Group>
                    ) : null}
                    <Group transform={[{ translateX: px(920) - px(260) }]}>
                        {drawText(quote, 0, middleY)}
                    </Group>
                </Group>
            ) : null}
            {mode === 'daily' ? (
                <Group>
                    {dotLine(footerY - px(40), C_SUB)}
                    {footerBlock(c.footer, C_FOOTER)}
                </Group>
            ) : (
                footerBlock(c.footer, 'rgba(255, 255, 255, 0.85)')
            )}
        </Group>
    );
}
