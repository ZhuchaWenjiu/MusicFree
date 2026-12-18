/**
 * BeatPrints 主题复刻：7 个主题，按源项目 consts.py 的常量与色值
 * 源画布 2280×3480 → 本海报 1080×1620（统一按 1080/2280 缩放）
 */
import { FontWeight, Group, Rect } from '@shopify/react-native-skia';

import { POSTER_HEIGHT, POSTER_WIDTH } from '../layout';

import {
    coverBlock,
    drawText,
    footerBlock,
    lyricBlock,
    textBlock,
} from './shared';

import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

export type BeatPrintsThemeId =
    | 'light'
    | 'dark'
    | 'catppuccin'
    | 'gruvbox'
    | 'nord'
    | 'rosepine'
    | 'everforest';

export const BEATPRINTS_THEMES: readonly BeatPrintsThemeId[] = [
    'light',
    'dark',
    'catppuccin',
    'gruvbox',
    'nord',
    'rosepine',
    'everforest',
];

/**
 * 源项目主题：背景为模板纯色（实测 RGB），wordmark 用主题强调色；文字色取 THEMES
 */
const THEME_COLORS: Record<
    BeatPrintsThemeId,
    { bg: string; text: string; wordmark: string[] }
> = {
    light: {
        bg: '#D1C9B6',
        text: '#322F30',
        wordmark: ['#322F30'],
    },
    dark: {
        bg: '#1D1E1E',
        text: '#C1BDB2',
        wordmark: ['#C1BDB2'],
    },
    catppuccin: {
        bg: '#181825',
        text: '#CDD6F4',
        wordmark: ['#8CAAEE', '#A6D189', '#EF9F76', '#E78284'],
    },
    gruvbox: {
        bg: '#1D2021',
        text: '#DDC7A1',
        wordmark: ['#7DAEA3', '#A9B665', '#E78A4E', '#EA6962'],
    },
    nord: {
        bg: '#2E3440',
        text: '#D8DEE9',
        wordmark: ['#8FBCBB', '#A3BE8C', '#D08770', '#BF616A'],
    },
    rosepine: {
        bg: '#1F1D2E',
        text: '#E0DEEF',
        wordmark: ['#C4A7E7', '#9CCFD8', '#F6C177', '#EBBCBA'],
    },
    everforest: {
        bg: '#272E33',
        text: '#D3C6AA',
        wordmark: ['#7FBBB3', '#A7C080', '#E69875', '#E67E80'],
    },
};

/** 源画布 2280×3480 → 1080×1620 的缩放 */
const SCALE = POSTER_WIDTH / 2280;
const px = (value: number) => value * SCALE;

export function beatprintsTemplate(
    id: BeatPrintsThemeId,
    c: PosterContent,
): ReactElement {
    const theme = THEME_COLORS[id];
    const coverSize = px(2040);
    const coverX = px(120);
    const coverY = px(120);
    const stripWidth = px(340);
    const stripHeight = px(85);
    const stripGap = px(10);

    const title = textBlock(c.title.toUpperCase(), {
        // consts.py Size.HEADING = 160（单行；源项目 heading() 会自适应缩字号）
        fontSize: px(160),
        color: theme.text,
        maxLines: 1,
        weight: FontWeight.Bold,
        width: px(1760),
    });
    const artist = c.artist
        ? textBlock(c.artist, {
              // consts.py Size.ARTIST = 120
              fontSize: px(120),
              color: theme.text,
              maxLines: 1,
              width: px(1760),
          })
        : null;
    const lyric = lyricBlock(c.lyricLines?.slice(0, 4), {
        x: px(120),
        width: px(1760),
        textColor: theme.text,
        translationColor: theme.text,
        // consts.py Size.LYRICS = 84；源项目固定 4 行，行距 84+12
        maxTextSize: px(84),
        minTextSize: px(56),
        gap: px(12),
    });

    // consts.py 的 Position 是文字基线（anchor="ls"）；Skia Paragraph 按顶对齐，
    // 因此标题/艺人要减去约 0.78 字高；歌词源项目用 anchor="lt"，保持顶部坐标
    const titleY = px(2550) - px(160) * 0.78;
    const artistY = px(2700) - px(120) * 0.78;
    const lyricY = px(2790);

    const strips = c.palette.colors.length
        ? c.palette.colors
        : [c.palette.main];
    const accent = c.palette.colors[0] ?? c.palette.main;

    // 源模板在 (1592, 2601) 有一枚 Deezer wordmark，按主题强调色着色
    const wordmarkNodes: ReactElement[] = [];
    let wordmarkX = px(1592);
    for (let index = 0; index < 'deezer'.length; index += 1) {
        const block = textBlock('deezer'[index] ?? '', {
            fontSize: px(96),
            color: theme.wordmark[index % theme.wordmark.length] ?? theme.text,
            maxLines: 1,
            width: px(220),
            weight: FontWeight.Bold,
        });
        wordmarkNodes.push(
            <Group key={index} transform={[{ translateX: wordmarkX }]}>
                {drawText(block, 0, px(2601))}
            </Group>,
        );
        wordmarkX += block.paragraph.getMaxIntrinsicWidth();
    }

    return (
        <Group>
            <Rect
                x={0}
                y={0}
                width={POSTER_WIDTH}
                height={POSTER_HEIGHT}
                color={theme.bg}
            />
            {coverBlock({
                artwork: c.artwork,
                x: coverX,
                y: coverY,
                size: coverSize,
                radius: px(8),
                shadowColor: 'rgba(0, 0, 0, 0.25)',
                placeholderBg: '#E4E0D8',
                placeholderGlyph: '#B4ADA0',
            })}
            <Group>
                {strips.slice(0, 6).map((color, index) => (
                    <Rect
                        key={index}
                        x={coverX + index * (stripWidth + stripGap)}
                        y={coverY + coverSize + px(80)}
                        width={stripWidth}
                        height={stripHeight}
                        color={color}
                    />
                ))}
            </Group>
            {drawText(title, coverX, titleY)}
            {artist ? drawText(artist, coverX, artistY) : null}
            {lyric.element ? (
                <Group transform={[{ translateY: lyricY }]}>
                    {lyric.element}
                </Group>
            ) : null}
            <Group>{wordmarkNodes}</Group>
            {footerBlock(c.footer, theme.text)}
            <Rect
                x={0}
                y={POSTER_HEIGHT - px(40)}
                width={POSTER_WIDTH}
                height={px(40)}
                color={accent}
            />
        </Group>
    );
}
