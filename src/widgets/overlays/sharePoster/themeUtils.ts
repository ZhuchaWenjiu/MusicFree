/**
 * 主题复刻的通用颜色工具：严格按参考项目的公式实现，不做主观调整
 */
export interface Rgb {
    r: number;
    g: number;
    b: number;
}

export function hexToRgb(hex: string): Rgb {
    const value = hex.replace('#', '');
    const full =
        value.length === 3
            ? value
                  .split('')
                  .map(c => c + c)
                  .join('')
            : value;
    return {
        r: parseInt(full.slice(0, 2), 16),
        g: parseInt(full.slice(2, 4), 16),
        b: parseInt(full.slice(4, 6), 16),
    };
}

export function rgbToHex({ r, g, b }: Rgb): string {
    const part = (value: number) =>
        Math.max(0, Math.min(255, Math.round(value)))
            .toString(16)
            .padStart(2, '0');
    return `#${part(r)}${part(g)}${part(b)}`;
}

/** Lyriks adjustBrightness(hex, percent)：每通道加 round(2.55*percent)，截断到 0–255 */
export function adjustBrightness(hex: string, percent: number): string {
    const amount = Math.round(2.55 * percent);
    const { r, g, b } = hexToRgb(hex);
    return rgbToHex({
        r: Math.max(0, Math.min(255, r + amount)),
        g: Math.max(0, Math.min(255, g + amount)),
        b: Math.max(0, Math.min(255, b + amount)),
    });
}

/** 线性插值混色：blend(c1, c2, ratio) */
export function blend(from: string, to: string, ratio: number): string {
    const a = hexToRgb(from);
    const b = hexToRgb(to);
    return rgbToHex({
        r: a.r * (1 - ratio) + b.r * ratio,
        g: a.g * (1 - ratio) + b.g * ratio,
        b: a.b * (1 - ratio) + b.b * ratio,
    });
}

/** 按系数缩放亮度（music-rec-card adjust） */
export function scaleColor(hex: string, factor: number): string {
    const { r, g, b } = hexToRgb(hex);
    return rgbToHex({
        r: Math.max(0, Math.min(255, Math.round(r * factor))),
        g: Math.max(0, Math.min(255, Math.round(g * factor))),
        b: Math.max(0, Math.min(255, Math.round(b * factor))),
    });
}

/** YIQ 感知亮度，阈值按参考项目给定 */
export function yiq(hex: string): number {
    const { r, g, b } = hexToRgb(hex);
    return (r * 299 + g * 587 + b * 114) / 1000;
}

/** WCAG 相对亮度 */
export function relativeLuminance(hex: string): number {
    const { r, g, b } = hexToRgb(hex);
    const channel = (value: number) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 对比度 */
export function contrastRatio(a: string, b: string): number {
    const la = relativeLuminance(a);
    const lb = relativeLuminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
