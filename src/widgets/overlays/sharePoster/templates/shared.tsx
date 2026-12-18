/**
 * 分享海报模板的公共件：文本段落、封面块、歌词块、页脚与分割线
 */
import {
    BlurMask,
    FontWeight,
    Group,
    Image as SkiaImage,
    Paragraph,
    RoundedRect,
    Skia,
    TextAlign,
} from '@shopify/react-native-skia';

import { POSTER_WIDTH } from '../layout';

import type { PosterLyricLine, PosterProgress } from '../layout';
import type { CoverPalette } from '../palette';
import type { SkImage, SkParagraph } from '@shopify/react-native-skia';
import type { ReactElement } from 'react';

/** 海报内边距（px） */
export const PAD_X = 72;
export const CONTENT_WIDTH = POSTER_WIDTH - PAD_X * 2;
/** 页脚（可多行）底行锚点与行高；多行时向上排 */
export const FOOTER_Y = 1530;
export const FOOTER_LINE_HEIGHT = 34;
/** 页脚上方的装饰线：给最多 3 行页脚留出空间 */
export const RULE_Y = 1450;

export interface PosterContent {
    title: string;
    artist?: string;
    album?: string;
    lyricLines?: readonly PosterLyricLine[];
    footer?: readonly string[];
    artwork: SkImage | null;
    /** 从封面提取的配色（新主题用它驱动背景与强调色） */
    palette: CoverPalette;
    /** 打开面板时的播放进度快照（now-playing 主题用） */
    progress?: PosterProgress;
}

export interface TextBlock {
    paragraph: SkParagraph;
    width: number;
    height: number;
}

export interface TextBlockOptions {
    fontSize: number;
    color: string;
    maxLines: number;
    weight?: FontWeight;
    align?: TextAlign;
    width?: number;
    heightMultiplier?: number;
    letterSpacing?: number;
}

export function textBlock(text: string, options: TextBlockOptions): TextBlock {
    const width = options.width ?? CONTENT_WIDTH;
    const paragraph = Skia.ParagraphBuilder.Make({
        maxLines: options.maxLines,
        ellipsis: '…',
        textAlign: options.align ?? TextAlign.Center,
    })
        .pushStyle({
            color: Skia.Color(options.color),
            fontSize: options.fontSize,
            fontStyle:
                options.weight === undefined
                    ? undefined
                    : { weight: options.weight },
            ...(options.heightMultiplier === undefined
                ? {}
                : { heightMultiplier: options.heightMultiplier }),
            ...(options.letterSpacing === undefined
                ? {}
                : { letterSpacing: options.letterSpacing }),
        })
        .addText(text)
        .pop()
        .build();
    paragraph.layout(width);
    return { paragraph, width, height: paragraph.getHeight() };
}

export function drawText(block: TextBlock, x: number, y: number): ReactElement {
    return (
        <Paragraph
            paragraph={block.paragraph}
            x={x}
            y={y}
            width={block.width}
        />
    );
}

export interface CoverOptions {
    artwork: SkImage | null;
    x: number;
    y: number;
    size: number;
    radius: number;
    shadowColor: string;
    placeholderBg: string;
    placeholderGlyph: string;
}

export function coverBlock(options: CoverOptions): ReactElement {
    const { artwork, x, y, size, radius } = options;
    const glyph = textBlock('♪', {
        fontSize: size * 0.42,
        color: options.placeholderGlyph,
        maxLines: 1,
        width: POSTER_WIDTH,
    });
    return (
        <Group>
            <RoundedRect
                x={x}
                y={y + 16}
                width={size}
                height={size}
                r={radius}
                color={options.shadowColor}
            >
                <BlurMask blur={28} style="normal" />
            </RoundedRect>
            {artwork ? (
                <Group
                    clip={Skia.RRectXY(
                        Skia.XYWHRect(x, y, size, size),
                        radius,
                        radius,
                    )}
                >
                    <SkiaImage
                        image={artwork}
                        x={x}
                        y={y}
                        width={size}
                        height={size}
                        fit="cover"
                    />
                </Group>
            ) : (
                <Group>
                    <RoundedRect
                        x={x}
                        y={y}
                        width={size}
                        height={size}
                        r={radius}
                        color={options.placeholderBg}
                    />
                    <Paragraph
                        paragraph={glyph.paragraph}
                        x={0}
                        y={y + (size - glyph.height) / 2}
                        width={glyph.width}
                    />
                </Group>
            )}
        </Group>
    );
}

export interface LyricBlockOptions {
    x: number;
    width: number;
    textColor: string;
    translationColor: string;
    /** 1–2 行时用 maxTextSize，3 行取中间值，4 行用 minTextSize */
    maxTextSize: number;
    minTextSize: number;
    /** 行与行之间的留白 */
    gap: number;
    align?: TextAlign;
    textWeight?: FontWeight;
}

export interface LyricBlock {
    element: ReactElement | null;
    height: number;
}

/**
 * 多行歌词块：每行原文 + 可选译文，按行数自动收字号；固定单行省略，保证最多 6 行也放得下
 * 返回元素与实测总高，调用方据此接后续内容
 */
export function lyricBlock(
    lines: readonly PosterLyricLine[] | undefined,
    options: LyricBlockOptions,
): LyricBlock {
    if (!lines || lines.length === 0) {
        return { element: null, height: 0 };
    }
    let fontSize =
        lines.length >= 4
            ? options.minTextSize
            : lines.length === 3
            ? Math.round((options.maxTextSize + options.minTextSize) / 2)
            : options.maxTextSize;
    // 5–6 行时再收字号，配合单行省略保证不越出版心
    if (lines.length > 4) {
        fontSize = Math.max(18, fontSize - (lines.length - 4) * 4);
    }
    const translationSize = Math.max(16, Math.round(fontSize * 0.72));
    const gap = lines.length > 4 ? Math.min(options.gap, 6) : options.gap;
    const align = options.align ?? TextAlign.Center;
    const children: ReactElement[] = [];
    let y = 0;
    lines.forEach((line, index) => {
        const text = textBlock(line.text, {
            fontSize,
            color: options.textColor,
            maxLines: 1,
            align,
            width: options.width,
            weight: options.textWeight,
        });
        children.push(
            <Paragraph
                key={`text-${index}`}
                paragraph={text.paragraph}
                x={options.x}
                y={y}
                width={text.width}
            />,
        );
        y += text.height;
        if (line.translation) {
            y += Math.max(4, Math.round(fontSize * 0.2));
            const translation = textBlock(line.translation, {
                fontSize: translationSize,
                color: options.translationColor,
                maxLines: 1,
                align,
                width: options.width,
            });
            children.push(
                <Paragraph
                    key={`translation-${index}`}
                    paragraph={translation.paragraph}
                    x={options.x}
                    y={y}
                    width={translation.width}
                />,
            );
            y += translation.height;
        }
        if (index < lines.length - 1) {
            y += gap;
        }
    });
    return { element: <Group>{children}</Group>, height: y };
}

export function footerBlock(
    footer: readonly string[] | undefined,
    color: string,
    align: TextAlign = TextAlign.Center,
): ReactElement | null {
    if (!footer || footer.length === 0) {
        return null;
    }
    const startY = FOOTER_Y - (footer.length - 1) * FOOTER_LINE_HEIGHT;
    return (
        <Group>
            {footer.map((line, index) => {
                const block = textBlock(line, {
                    fontSize: 26,
                    color,
                    maxLines: 1,
                    align,
                });
                return (
                    <Paragraph
                        key={index}
                        paragraph={block.paragraph}
                        x={PAD_X}
                        y={startY + index * FOOTER_LINE_HEIGHT}
                        width={block.width}
                    />
                );
            })}
        </Group>
    );
}

export function centerRule(color: string): ReactElement {
    const width = 64;
    return (
        <RoundedRect
            x={POSTER_WIDTH / 2 - width / 2}
            y={RULE_Y}
            width={width}
            height={4}
            r={2}
            color={color}
        />
    );
}
