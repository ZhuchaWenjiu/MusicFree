/**
 * Skia 图片 → 像素 → 色板（唯一依赖 Skia 的取色适配层，不进单测）
 */
import { ColorType } from '@shopify/react-native-skia';

import { FALLBACK_PALETTE, paletteFromPixels } from './palette';

import type { CoverPalette } from './palette';
import type { SkImage } from '@shopify/react-native-skia';

/** 从 Skia 图片提取色板；失败 / 非 8bit RGBA 图片返回兜底色板 */
export function extractCoverPalette(image: SkImage | null): CoverPalette {
    if (!image) {
        return FALLBACK_PALETTE;
    }
    const info = image.getImageInfo();
    const supported =
        info.colorType === ColorType.RGBA_8888 ||
        info.colorType === ColorType.BGRA_8888 ||
        info.colorType === ColorType.RGB_888x;
    if (!supported) {
        return FALLBACK_PALETTE;
    }
    const pixels = image.readPixels();
    if (!(pixels instanceof Uint8Array)) {
        return FALLBACK_PALETTE;
    }
    return (
        paletteFromPixels(
            pixels,
            info.width,
            info.height,
            info.colorType === ColorType.BGRA_8888,
        ) ?? FALLBACK_PALETTE
    );
}
