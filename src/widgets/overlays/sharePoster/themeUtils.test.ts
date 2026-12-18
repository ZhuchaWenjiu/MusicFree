import {
    adjustBrightness,
    blend,
    contrastRatio,
    hexToRgb,
    rgbToHex,
    scaleColor,
    yiq,
} from './themeUtils';

describe('themeUtils', () => {
    it('converts hex and rgb', () => {
        expect(hexToRgb('#1DB954')).toEqual({ r: 29, g: 185, b: 84 });
        expect(rgbToHex({ r: 29, g: 185, b: 84 })).toBe('#1db954');
        expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    });

    it('matches Lyriks adjustBrightness(-50)', () => {
        // Math.round(2.55 * -50) = -127
        expect(adjustBrightness('#1DB954', -50)).toBe('#003a00');
    });

    it('blends colors', () => {
        expect(blend('#000000', '#ffffff', 0.5)).toBe('#808080');
    });

    it('computes YIQ and WCAG contrast', () => {
        expect(yiq('#ffffff')).toBe(255);
        expect(yiq('#000000')).toBe(0);
        expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 1);
    });

    it('matches music-rec-card adaptive colors', () => {
        // 背景亮度 > 140 → 主色 ×0.6；否则 ×1.8
        expect(scaleColor('#808080', 0.6)).toBe('#4d4d4d');
        expect(scaleColor('#808080', 1.8)).toBe('#e6e6e6');
        // 引号色：亮度 > 150 → blend(theme, white, 0.2)
        expect(blend('#808080', '#ffffff', 0.2)).toBe('#999999');
    });
});
