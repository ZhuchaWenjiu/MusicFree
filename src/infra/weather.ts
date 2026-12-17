/**
 * 极简天气：按出口 IP 从 wttr.in 取当前天气文本（图标 + 温度）
 *
 * 不做定位权限、不落盘；失败返回 undefined，由调用方自行回退（分享海报回退日期）
 */
import axios from 'axios';

const WEATHER_URL = 'https://wttr.in/?format=%c+%t';
const WEATHER_TIMEOUT_MS = 6000;
const CACHE_TTL_MS = 30 * 60 * 1000;
const WEATHER_UA =
    'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

let cached: { text: string; at: number } | null = null;

/** 取当前天气文本；同一进程内缓存 30 分钟 */
export async function getCurrentWeatherText(): Promise<string | undefined> {
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
        return cached.text;
    }
    try {
        const res = await axios.get<string>(WEATHER_URL, {
            responseType: 'text',
            timeout: WEATHER_TIMEOUT_MS,
            headers: { 'User-Agent': WEATHER_UA },
        });
        const text = String(res.data ?? '').trim();
        // 只认短文本：wttr.in 偶发返回 HTML / 长说明时按失败处理，交给调用方回退
        if (!text || text.length > 40 || /[<>\r\n]/.test(text)) {
            return undefined;
        }
        cached = { text, at: Date.now() };
        return text;
    } catch {
        return undefined;
    }
}
