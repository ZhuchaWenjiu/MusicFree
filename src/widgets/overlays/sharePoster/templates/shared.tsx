/**
 * 分享海报模板的公共件：文本段落、封面块、页脚与分割线
 */
import {
    BlurMask,
    Group,
    Image as SkiaImage,
    Paragraph,
    RoundedRect,
    Skia,
    TextAlign,
} from '@shopify/react-native-skia';

import { POSTER_WIDTH } from '../layout';

import type {
    FontWeight,
    SkImage,
    SkParagraph,
} from '@shopify/react-native-skia';
import type { ReactElement } from 'react';

/** 海报内边距（px） */
export const PAD_X = 72;
export const CONTENT_WIDTH = POSTER_WIDTH - PAD_X * 2;
export const FOOTER_Y = 1530;
export const RULE_Y = FOOTER_Y - 56;

export interface PosterContent {
    title: string;
    artist?: string;
    album?: string;
    lyric?: string;
    lyricTranslation?: string;
    footer?: string;
    artwork: SkImage | null;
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

export function footerBlock(
    footer: string | undefined,
    color: string,
    align: TextAlign = TextAlign.Center,
): ReactElement | null {
    if (!footer) {
        return null;
    }
    const block = textBlock(footer, {
        fontSize: 26,
        color,
        maxLines: 1,
        align,
    });
    return drawText(block, PAD_X, FOOTER_Y);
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
