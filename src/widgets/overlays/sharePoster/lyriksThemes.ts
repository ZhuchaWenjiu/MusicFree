/**
 * Lyriks 主题复刻：全部 9 个主题，色值 / 渐变角度 / 叠层严格来自源项目
 * 来源：meschack/lyriks frontend/src/lib/constants.ts + satori-card.tsx
 */
import { adjustBrightness } from './themeUtils';

import type { CoverPalette } from './palette';

export type LyriksThemeId =
    | 'gradient-spotify'
    | 'gradient-purple'
    | 'gradient-sunset'
    | 'gradient-ocean'
    | 'gradient-dark'
    | 'solid-black'
    | 'solid-white'
    | 'blur-artwork'
    | 'custom';

export const LYRICS_THEMES: readonly LyriksThemeId[] = [
    'gradient-spotify',
    'gradient-purple',
    'gradient-sunset',
    'gradient-ocean',
    'gradient-dark',
    'solid-black',
    'solid-white',
    'blur-artwork',
    'custom',
];

export interface LyriksBackground {
    /** 渐变色（前后）；纯色主题只有一个 */
    colors: string[];
    /** 渐变方向：'vertical' = 180deg，'diagonal' = 135deg，'solid' = 纯色 */
    direction: 'vertical' | 'diagonal' | 'solid';
    /** 是否用封面模糊铺底（blur-artwork） */
    blurArtwork: boolean;
}

/** 按源项目公式取背景；Spotify 有主色时用 主色 → 主色-50 亮度 的渐变 */
export function lyriksBackground(
    id: LyriksThemeId,
    palette: CoverPalette,
    customColor?: string,
): LyriksBackground {
    switch (id) {
        case 'gradient-spotify': {
            const main = palette.colors.length ? palette.main : '#1DB954';
            return {
                colors: [main, adjustBrightness(main, -50)],
                direction: 'vertical',
                blurArtwork: false,
            };
        }
        case 'gradient-purple':
            return {
                colors: ['#667eea', '#764ba2'],
                direction: 'diagonal',
                blurArtwork: false,
            };
        case 'gradient-sunset':
            return {
                colors: ['#f093fb', '#f5576c'],
                direction: 'diagonal',
                blurArtwork: false,
            };
        case 'gradient-ocean':
            return {
                colors: ['#4facfe', '#00f2fe'],
                direction: 'diagonal',
                blurArtwork: false,
            };
        case 'gradient-dark':
            return {
                colors: ['#2d3436', '#000000'],
                direction: 'vertical',
                blurArtwork: false,
            };
        case 'solid-black':
            return {
                colors: ['#000000'],
                direction: 'solid',
                blurArtwork: false,
            };
        case 'solid-white':
            return {
                colors: ['#ffffff'],
                direction: 'solid',
                blurArtwork: false,
            };
        case 'blur-artwork':
            return {
                colors: ['#1a1a1a'],
                direction: 'solid',
                blurArtwork: true,
            };
        case 'custom':
            return {
                colors: [customColor || '#1a1a1a'],
                direction: 'solid',
                blurArtwork: false,
            };
    }
}
