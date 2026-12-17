/** 分享海报的纯计算工具（无 Skia / 平台依赖，可单测） */

/** 海报输出尺寸：2:3，与面板展示画幅一致 */
export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1620;

/** 归一化海报文本：去首尾空白，空串视为缺省 */
export function cleanPosterText(value?: string): string | undefined {
    const text = typeof value === 'string' ? value.trim() : '';
    return text.length > 0 ? text : undefined;
}

/** 海报缓存文件名：由歌曲信息决定，同一首歌重复分享覆盖同一个文件 */
export function posterFileName(input: {
    title: string;
    artist?: string;
    album?: string;
    artwork?: string;
}): string {
    const raw = [
        input.title,
        input.artist ?? '',
        input.album ?? '',
        input.artwork ?? '',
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
