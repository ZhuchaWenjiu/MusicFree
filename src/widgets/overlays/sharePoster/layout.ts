/** 分享海报的纯计算工具（无 Skia / 平台依赖，可单测） */

/** 海报输出尺寸：2:3，与面板展示画幅一致 */
export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1620;

/** 海报样式：值域与配置项 sharePoster.style 一致 */
export type PosterStyle =
    | 'paper'
    | 'dark'
    | 'minimal'
    | 'vinyl'
    | 'lyric'
    | 'sunset'
    | 'ocean'
    | 'film'
    | 'neon'
    | 'palette'
    | 'blur'
    | 'daily'
    | 'lyr-spotify'
    | 'lyr-purple'
    | 'lyr-sunset'
    | 'lyr-ocean'
    | 'lyr-dark'
    | 'lyr-black'
    | 'lyr-white'
    | 'lyr-blur'
    | 'lyr-custom'
    | 'mr-daily'
    | 'mr-card'
    | 'mr-lyric'
    | 'mr-playing'
    | 'bp-light'
    | 'bp-dark'
    | 'bp-catppuccin'
    | 'bp-gruvbox'
    | 'bp-nord'
    | 'bp-rosepine'
    | 'bp-everforest';

/** 可选样式（展示顺序） */
export const POSTER_STYLES: readonly PosterStyle[] = [
    'paper',
    'dark',
    'minimal',
    'vinyl',
    'lyric',
    'sunset',
    'ocean',
    'film',
    'neon',
    'palette',
    'blur',
    'daily',
    'lyr-spotify',
    'lyr-purple',
    'lyr-sunset',
    'lyr-ocean',
    'lyr-dark',
    'lyr-black',
    'lyr-white',
    'lyr-blur',
    'lyr-custom',
    'mr-daily',
    'mr-card',
    'mr-lyric',
    'mr-playing',
    'bp-light',
    'bp-dark',
    'bp-catppuccin',
    'bp-gruvbox',
    'bp-nord',
    'bp-rosepine',
    'bp-everforest',
];

/** 海报上显示的一句歌词（原文 + 可选译文） */
export interface PosterLyricLine {
    text: string;
    translation?: string;
}

/** 海报最多同时显示的歌词行数：区间选词上限（参考 Lyriks） */
export const MAX_POSTER_LYRIC_LINES = 6;

/** 海报页脚可选的组成项 */
export type SharePosterFooterPart = 'date' | 'weather' | 'custom';

/** 打开面板时的播放进度快照（now-playing 主题用） */
export interface PosterProgress {
    position: number;
    duration: number;
}

/** 归一化海报文本：去首尾空白，空串视为缺省 */
export function cleanPosterText(value?: string): string | undefined {
    const text = typeof value === 'string' ? value.trim() : '';
    return text.length > 0 ? text : undefined;
}

/** 海报页脚日期：本地时区的 YYYY.MM.DD */
export function formatPosterDate(date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
}

/** 海报缓存文件名：由全部海报内容决定，内容相同才复用同一个文件 */
export function posterFileName(input: {
    title: string;
    artist?: string;
    album?: string;
    artwork?: string;
    lyricLines?: readonly PosterLyricLine[];
    footer?: readonly string[];
    style?: string;
}): string {
    const lyrics =
        input.lyricLines
            ?.map(line => `${line.text}\n${line.translation ?? ''}`)
            .join('\n') ?? '';
    const raw = [
        input.style ?? '',
        input.title,
        input.artist ?? '',
        input.album ?? '',
        input.artwork ?? '',
        lyrics,
        input.footer?.join('\n') ?? '',
    ].join('\n');
    return `share-poster-${hashString(raw)}.jpg`;
}

/** 字符串哈希（36 进制），仅用于缓存文件名，不用于安全场景 */
export function hashString(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
        hash = (hash * 31 + input.charCodeAt(i)) % 0x100000000;
    }
    return hash.toString(36);
}
