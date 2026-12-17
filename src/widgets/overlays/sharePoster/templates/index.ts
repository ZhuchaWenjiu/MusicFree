import { darkTemplate } from './dark';
import { lyricTemplate } from './lyric';
import { minimalTemplate } from './minimal';
import { paperTemplate } from './paper';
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
        case 'paper':
        default:
            return paperTemplate(content);
    }
}
