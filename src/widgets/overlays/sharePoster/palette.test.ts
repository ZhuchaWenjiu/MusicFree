import { paletteFromPixels } from './palette';

function makePixels(
    width: number,
    height: number,
    color: [number, number, number],
): Uint8Array {
    const pixels = new Uint8Array(width * height * 4);
    for (let i = 0; i < width * height; i += 1) {
        pixels[i * 4] = color[0];
        pixels[i * 4 + 1] = color[1];
        pixels[i * 4 + 2] = color[2];
        pixels[i * 4 + 3] = 255;
    }
    return pixels;
}

describe('paletteFromPixels', () => {
    it('returns null for invalid input', () => {
        expect(paletteFromPixels(new Uint8Array(4), 0, 10, false)).toBeNull();
        expect(paletteFromPixels(new Uint8Array(4), 10, 10, false)).toBeNull();
    });

    it('extracts a dominant color from RGBA pixels', () => {
        const result = paletteFromPixels(
            makePixels(8, 8, [200, 100, 50]),
            8,
            8,
            false,
        );
        expect(result).not.toBeNull();
        expect(result?.main).toBe('#c86432');
        expect(result?.colors).toHaveLength(1);
        // 0.299*200 + 0.587*100 + 0.114*50 ≈ 124，低于 128，判为偏暗
        expect(result?.isDark).toBe(true);
    });

    it('detects dark main color', () => {
        const result = paletteFromPixels(
            makePixels(8, 8, [20, 24, 30]),
            8,
            8,
            false,
        );
        expect(result?.isDark).toBe(true);
    });

    it('handles BGRA order', () => {
        const pixels = makePixels(8, 8, [200, 100, 50]);
        const result = paletteFromPixels(pixels, 8, 8, true);
        expect(result?.main).toBe('#3264c8');
    });

    it('skips transparent and washed out pixels', () => {
        const pixels = makePixels(8, 8, [250, 250, 250]);
        const result = paletteFromPixels(pixels, 8, 8, false);
        expect(result?.colors).toHaveLength(0);
        expect(result?.main).toBe('#3A3A3A');
    });
});
