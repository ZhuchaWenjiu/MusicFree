import { blurTemplate } from './blur';
import { dailyTemplate } from './daily';
import { darkTemplate } from './dark';
import { filmTemplate } from './film';
import { lyricTemplate } from './lyric';
import { minimalTemplate } from './minimal';
import { neonTemplate } from './neon';
import { oceanTemplate } from './ocean';
import { paletteTemplate } from './palette';
import { paperTemplate } from './paper';
import { sunsetTemplate } from './sunset';
import { vinylTemplate } from './vinyl';

import type { PosterStyle } from '../layout';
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
        case 'paper':
        default:
            return paperTemplate(content);
    }
}
