/**
 * music-rec-card 复刻：4 个 mode（daily / card / lyric / now-playing）
 *
 * 严格按源项目 CardLayout 常量与 mode 高度公式，按源画布总高 1964 → 1620 等比缩放，
 * 水平居中（源 1000 宽 → 825，左右各留 127.5）。字体索引的粗细用 Skia 字重近似。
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

import { coverBlock, drawText, lyricBlock, textBlock } from './shared';

import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

export type MusicRecMode = 'daily' | 'card' | 'lyric' | 'now-playing';

export const MUSIC_REC_MODES: readonly MusicRecMode[] = [
    'daily',
    'card',
    'lyric',
    'now-playing',
];

/** 源画布总高 1964 → 1620 等比缩放；内容宽 1000 → 825，左右居中 */
const S = POSTER_HEIGHT / 1964;
const px = (value: number) => value * S;
const CONTENT_OFFSET = (POSTER_WIDTH - px(1000)) / 2;
const X = (value: number) => CONTENT_OFFSET + px(value);

/** 默认色值（renderer.py CardStyle） */
const C_MAIN = '#2A2A2A';
const C_SUB = '#555555';
const C_QUOTE = '#4A4A4A';
const C_ACCENT = '#D0D0D0';
const CARD_BG = '#FDFDFD';

/** 月份色：背景亮度 >140 → 主色×0.6，否则 ×1.8 */
function monthColor(theme: string): string {
    return yiq(theme) > 140 ? scaleColor(theme, 0.6) : scaleColor(theme, 1.8);
}

/** 引号色：背景亮度 >150 → blend(theme, white, 0.2)，否则 0.6 */
function decoColor(theme: string): string {
    return yiq(theme) > 150
        ? blend(theme, '#FFFFFF', 0.2)
        : blend(theme, '#FFFFFF', 0.6);
}

function dotLine(y: number): ReactElement {
    const dots: ReactElement[] = [];
    for (let x = X(80); x <= X(920); x += px(20)) {
        dots.push(<Circle key={x} cx={x} cy={y} r={px(2)} color={C_ACCENT} />);
    }
    return <Group>{dots}</Group>;
}

function formatTime(seconds: number): string {
    const total = Math.max(0, Math.floor(seconds));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
}

export function musicRecTemplate(
    mode: MusicRecMode,
    c: PosterContent,
): ReactElement {
    const theme = c.palette.main;
    const cardY = px(40);
    const cardX = X(40);
    const cardW = px(920);
    const coverSize = px(840);
    const coverX = X(80);
    const coverY = px(80);
    const headerY = px(950);

    const title = textBlock(c.title, {
        fontSize: px(44),
        color: C_MAIN,
        maxLines: 1,
        weight: FontWeight.Bold,
        align: TextAlign.Start,
        width: px(840),
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              fontSize: px(26),
              color: C_SUB,
              maxLines: 1,
              align: TextAlign.Start,
              width: px(840),
          })
        : null;
    const headerH = title.height + px(15) + (artist?.height ?? 0);
    const sepY = headerY + headerH + px(30);
    const midY = sepY + px(40);

    const lyric =
        mode === 'daily' || mode === 'lyric'
            ? lyricBlock(c.lyricLines?.slice(0, 4), {
                  x: mode === 'daily' ? X(320) : X(80),
                  width: px(mode === 'daily' ? 600 : 840),
                  textColor: C_QUOTE,
                  translationColor: C_SUB,
                  maxTextSize: px(34),
                  minTextSize: px(27),
                  gap: px(10),
                  align: TextAlign.Start,
              })
            : null;
    // 源项目 total_card_h 由内容推导，不强行拉满画布
    const headerSectionH =
        headerH + (mode === 'daily' || mode === 'lyric' ? px(74) : 0);
    const middleH =
        mode === 'daily' || mode === 'lyric'
            ? Math.max(
                  px(200),
                  (lyric?.height ?? 0) + px(mode === 'daily' ? 70 : 30),
              )
            : 0;
    const footerInnerH =
        mode === 'daily'
            ? px(97)
            : mode === 'now-playing'
            ? px(170)
            : mode === 'card'
            ? px(60)
            : 0;
    const cardH =
        px(40) +
        px(840) +
        headerSectionH +
        footerInnerH +
        (mode === 'daily' || mode === 'lyric' ? px(30) + middleH : 0);
    const cardBottom = cardY + cardH;

    const day = (() => {
        const match = c.footer?.find(line =>
            /^\d{4}\.\d{2}\.\d{2}$/.test(line),
        );
        return match
            ? match.slice(8, 10)
            : String(new Date().getDate()).padStart(2, '0');
    })();
    const month = new Date()
        .toLocaleString('en', { month: 'short' })
        .toUpperCase();
    const monthBlock = textBlock(month, {
        fontSize: px(40),
        color: monthColor(theme),
        maxLines: 1,
        weight: FontWeight.Medium,
        align: TextAlign.Start,
        width: px(200),
    });
    const dayBlock = textBlock(day, {
        fontSize: px(90),
        color: C_MAIN,
        maxLines: 1,
        weight: FontWeight.Medium,
        align: TextAlign.Start,
        width: px(200),
    });
    const quote = textBlock('”', {
        fontSize: px(100),
        color: decoColor(theme),
        maxLines: 1,
        align: TextAlign.End,
        width: px(180),
    });

    const footerText = (c.footer ?? []).join('  ·  ');
    const footerBlockText = footerText
        ? textBlock(footerText, {
              fontSize: px(32),
              color: C_SUB,
              maxLines: 1,
              align: TextAlign.Center,
              width: px(840),
          })
        : null;

    const showProgress = mode === 'now-playing';
    const ratio = c.progress?.duration
        ? Math.max(0, Math.min(1, c.progress.position / c.progress.duration))
        : 0.35;
    const barY = headerY + headerH + px(34);
    const barH = px(14);
    const barW = px(840);
    const barX = X(80);
    const playedW = Math.max(barH, barW * ratio);
    const deco = decoColor(theme);
    const playedColor = blend(deco, CARD_BG, 0.2);
    const unplayedColor = blend(deco, '#FFFFFF', 0.55);
    const leftTime = textBlock(formatTime(c.progress?.position ?? 0), {
        fontSize: px(28),
        color: C_SUB,
        maxLines: 1,
        align: TextAlign.Start,
        width: px(200),
    });
    const rightTime = textBlock(formatTime(c.progress?.duration ?? 0), {
        fontSize: px(28),
        color: C_SUB,
        maxLines: 1,
        align: TextAlign.End,
        width: px(200),
    });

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
            {showProgress ? (
                <Group>
                    <RoundedRect
                        x={barX}
                        y={barY}
                        width={barW}
                        height={barH}
                        r={barH / 2}
                        color={unplayedColor}
                    />
                    <RoundedRect
                        x={barX}
                        y={barY}
                        width={playedW}
                        height={barH}
                        r={barH / 2}
                        color={playedColor}
                    />
                    {drawText(leftTime, barX, barY + barH + px(14))}
                    <Group transform={[{ translateX: X(920) - px(200) }]}>
                        {drawText(rightTime, 0, barY + barH + px(14))}
                    </Group>
                </Group>
            ) : null}
            {mode === 'daily' || mode === 'lyric' ? (
                <Group>
                    <Rect
                        x={X(80)}
                        y={sepY}
                        width={px(840)}
                        height={1}
                        color="rgba(0,0,0,0.06)"
                    />
                    {mode === 'daily' ? (
                        <Group>
                            {drawText(monthBlock, X(100), midY)}
                            {drawText(
                                dayBlock,
                                X(100),
                                midY + monthBlock.height + px(10),
                            )}
                        </Group>
                    ) : null}
                    {lyric?.element ? (
                        <Group
                            transform={[
                                {
                                    translateY:
                                        midY +
                                        (mode === 'daily' ? px(5) : px(0)),
                                },
                            ]}
                        >
                            {lyric.element}
                        </Group>
                    ) : null}
                    <Group transform={[{ translateX: X(920) - quote.width }]}>
                        {drawText(quote, 0, midY)}
                    </Group>
                </Group>
            ) : null}
            {footerBlockText ? (
                <Group>
                    {mode === 'daily' ? dotLine(cardBottom - px(77)) : null}
                    <Group
                        transform={[
                            {
                                translateX:
                                    X(40) +
                                    (px(920) - footerBlockText.width) / 2,
                            },
                        ]}
                    >
                        {drawText(
                            footerBlockText,
                            0,
                            mode === 'daily'
                                ? cardBottom - px(53)
                                : cardBottom - px(20),
                        )}
                    </Group>
                </Group>
            ) : null}
        </Group>
    );
}
