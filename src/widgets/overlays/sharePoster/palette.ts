/**
 * 从封面像素提取海报配色（纯计算，Skia 解码的像素 → 色板）
 *
 * 做法：按网格采样，把颜色量化到 5bit 桶统计频次，取前几名的桶内平均色；
 * 过暗 / 过亮 / 透明像素不计，避免封面里的黑边或留白主导配色
 */
export interface CoverPalette {
    /** 最多 6 个代表色（频次从高到低） */
    colors: string[];
    /** 主色（colors[0] 或全图平均色） */
    main: string;
    /** 主色是否偏暗（用于决定文字用深色还是浅色） */
    isDark: boolean;
}

/** 采样网格目标点数：大图只取约 1500 点，避免全图遍历 */
const SAMPLE_TARGET = 1500;
const QUANT_BITS = 5;

interface Bucket {
    count: number;
    r: number;
    g: number;
    b: number;
}

function toHex(value: number): string {
    return Math.round(Math.max(0, Math.min(255, value)))
        .toString(16)
        .padStart(2, '0');
}

function colorHex(r: number, g: number, b: number): string {
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function isUsable(r: number, g: number, b: number, a: number): boolean {
    if (a < 128) {
        return false;
    }
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    return luminance > 24 && luminance < 232;
}

/**
 * 从 RGBA/BGRA 像素缓冲区提取色板
 * @param bgra 像素通道是否为 BGRA 顺序
 */
export function paletteFromPixels(
    pixels: Uint8Array,
    width: number,
    height: number,
    bgra: boolean,
): CoverPalette | null {
    if (width <= 0 || height <= 0) {
        return null;
    }
    const bytesPerPixel = 4;
    if (pixels.length < width * height * bytesPerPixel) {
        return null;
    }
    const step = Math.max(
        1,
        Math.floor(Math.sqrt((width * height) / SAMPLE_TARGET)),
    );
    const buckets = new Map<number, Bucket>();
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let samples = 0;

    for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
            const offset = (y * width + x) * bytesPerPixel;
            const first = pixels[offset] ?? 0;
            const second = pixels[offset + 1] ?? 0;
            const third = pixels[offset + 2] ?? 0;
            const alpha = pixels[offset + 3] ?? 255;
            const r = bgra ? third : first;
            const g = second;
            const b = bgra ? first : third;
            if (!isUsable(r, g, b, alpha)) {
                continue;
            }
            sumR += r;
            sumG += g;
            sumB += b;
            samples += 1;
            const bucketSize = 2 ** (8 - QUANT_BITS);
            const key =
                Math.floor(r / bucketSize) * bucketSize ** 2 +
                Math.floor(g / bucketSize) * bucketSize +
                Math.floor(b / bucketSize);
            const bucket = buckets.get(key);
            if (bucket) {
                bucket.count += 1;
                bucket.r += r;
                bucket.g += g;
                bucket.b += b;
            } else {
                buckets.set(key, { count: 1, r, g, b });
            }
        }
    }

    const ranked = [...buckets.values()]
        .sort((a, b) => b.count - a.count)
        .slice(0, 6)
        .map(bucket =>
            colorHex(
                bucket.r / bucket.count,
                bucket.g / bucket.count,
                bucket.b / bucket.count,
            ),
        );
    const average = samples
        ? colorHex(sumR / samples, sumG / samples, sumB / samples)
        : '#3A3A3A';
    const main = ranked[0] ?? average;
    const red = parseInt(main.slice(1, 3), 16);
    const green = parseInt(main.slice(3, 5), 16);
    const blue = parseInt(main.slice(5, 7), 16);
    return {
        colors: ranked,
        main,
        isDark: 0.299 * red + 0.587 * green + 0.114 * blue < 128,
    };
}

/** 没有封面时的兜底色板（暖灰系） */
export const FALLBACK_PALETTE: CoverPalette = {
    colors: ['#8E8578', '#B8AEA0', '#D8CEBE', '#6E675E', '#C7BCA9', '#4E4941'],
    main: '#8E8578',
    isDark: false,
};
