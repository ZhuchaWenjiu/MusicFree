import { beatprintsTemplate } from './beatprints';
import { blurTemplate } from './blur';
import { dailyTemplate } from './daily';
import { darkTemplate } from './dark';
import { filmTemplate } from './film';
import { lyricTemplate } from './lyric';
import { lyriksTemplate } from './lyriks';
import { minimalTemplate } from './minimal';
import { musicRecTemplate } from './musicRec';
import { neonTemplate } from './neon';
import { oceanTemplate } from './ocean';
import { paletteTemplate } from './palette';
import { paperTemplate } from './paper';
import { sunsetTemplate } from './sunset';
import { vinylTemplate } from './vinyl';

import type { BeatPrintsThemeId } from './beatprints';
import type { PosterStyle } from '../layout';
import type { LyriksThemeId } from '../lyriksThemes';
import type { PosterContent } from './shared';
import type { ReactElement } from 'react';

/** 按样式构建海报元素树 */
export function buildPosterElement(
    style: PosterStyle,
    content: PosterContent,
): ReactElement {
    switch (style) {
        case 'dark':
            return darkTemplate(content);
        case 'minimal':
            return minimalTemplate(content);
        case 'vinyl':
            return vinylTemplate(content);
        case 'lyric':
            return lyricTemplate(content);
        case 'sunset':
            return sunsetTemplate(content);
        case 'ocean':
            return oceanTemplate(content);
        case 'film':
            return filmTemplate(content);
        case 'neon':
            return neonTemplate(content);
        case 'palette':
            return paletteTemplate(content);
        case 'blur':
            return blurTemplate(content);
        case 'daily':
            return dailyTemplate(content);
        case 'lyr-spotify':
        case 'lyr-purple':
        case 'lyr-sunset':
        case 'lyr-ocean':
        case 'lyr-dark':
        case 'lyr-black':
        case 'lyr-white':
        case 'lyr-blur':
        case 'lyr-custom':
            return lyriksTemplate(style.slice(4) as LyriksThemeId, content);
        case 'mr-daily':
            return musicRecTemplate('daily', content);
        case 'mr-card':
            return musicRecTemplate('card', content);
        case 'mr-lyric':
            return musicRecTemplate('lyric', content);
        case 'mr-playing':
            return musicRecTemplate('now-playing', content);
        case 'bp-light':
        case 'bp-dark':
        case 'bp-catppuccin':
        case 'bp-gruvbox':
        case 'bp-nord':
        case 'bp-rosepine':
        case 'bp-everforest':
            return beatprintsTemplate(
                style.slice(3) as BeatPrintsThemeId,
                content,
            );
        case 'paper':
        default:
            return paperTemplate(content);
    }
}
