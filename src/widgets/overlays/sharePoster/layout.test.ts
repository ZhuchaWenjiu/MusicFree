import {
    cleanPosterText,
    formatPosterDate,
    hashString,
    posterFileName,
} from './layout';

describe('cleanPosterText', () => {
    it('trims text and drops blank values', () => {
        expect(cleanPosterText('  稻香  ')).toBe('稻香');
        expect(cleanPosterText('   ')).toBeUndefined();
        expect(cleanPosterText(undefined)).toBeUndefined();
    });
});

describe('formatPosterDate', () => {
    it('formats the local date as YYYY.MM.DD', () => {
        expect(formatPosterDate(new Date(2026, 11, 17))).toBe('2026.12.17');
        expect(formatPosterDate(new Date(2026, 0, 5))).toBe('2026.01.05');
    });
});

describe('posterFileName', () => {
    it('is deterministic and changes with song fields', () => {
        const base = {
            title: '稻香',
            artist: '周杰伦',
            album: '魔杰座',
            artwork: 'https://a/1.jpg',
        };
        const name = posterFileName(base);
        expect(name).toBe(posterFileName({ ...base }));
        expect(name).toMatch(/^share-poster-[0-9a-z]+\.jpg$/);
        expect(posterFileName({ ...base, title: '晴天' })).not.toBe(name);
        expect(posterFileName({ ...base, artist: '其他' })).not.toBe(name);
        expect(posterFileName({ ...base, album: '其他' })).not.toBe(name);
        expect(
            posterFileName({ ...base, artwork: 'https://a/2.jpg' }),
        ).not.toBe(name);
    });

    it('changes with poster style, lyrics and footer', () => {
        const base = { title: '稻香' };
        const name = posterFileName(base);
        expect(posterFileName({ ...base, style: 'neon' })).not.toBe(name);
        expect(
            posterFileName({
                ...base,
                lyricLines: [{ text: '回家吧' }],
            }),
        ).not.toBe(name);
        expect(
            posterFileName({
                ...base,
                lyricLines: [{ text: '回家吧', translation: 'Go home' }],
            }),
        ).not.toBe(
            posterFileName({
                ...base,
                lyricLines: [{ text: '回家吧' }],
            }),
        );
        expect(posterFileName({ ...base, footer: ['2026.12.17'] })).not.toBe(
            name,
        );
        expect(
            posterFileName({
                ...base,
                footer: ['2026.12.17', '✨ -4°C'],
            }),
        ).not.toBe(posterFileName({ ...base, footer: ['2026.12.17'] }));
    });
});

describe('hashString', () => {
    it('is stable and separates similar inputs', () => {
        expect(hashString('abc')).toBe(hashString('abc'));
        expect(hashString('abc')).not.toBe(hashString('abd'));
    });
});
