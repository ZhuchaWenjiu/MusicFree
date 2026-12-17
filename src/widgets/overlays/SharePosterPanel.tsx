/**
 * 分享海报面板：按当前歌曲生成 Skia 海报并展示
 *
 * 支持切换海报样式、选一句歌词（默认跟随正在播放的当前行）、选择页脚（日期 / 自定义文字 / 不显示）；
 * 保存/分享走相册写入 + 系统分享；海报生成失败时退回打包的静态图
 */
import {
    CachesDirectoryPath,
    copyFileRes,
    downloadFile,
    exists,
} from '@dr.pogodin/react-native-fs';
import { useEffect, useMemo, useState } from 'react';
import {
    Image as RNImage,
    Platform,
    StyleSheet,
    useWindowDimensions,
    View,
} from 'react-native';
import { openSettings } from 'react-native-permissions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import sharePosterImage from '@/assets/images/share-poster.jpg';
import { defineFullScreen, showToast } from '@/components/overlay';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ChipRow } from '@/components/ui/ChipRow';
import { Image } from '@/components/ui/Image';
import { Spinner } from '@/components/ui/Spinner';
import { config, useConfig } from '@/core/config';
import { lyric, parseLyric, useCurrentLyricLine, useLyric } from '@/core/lyric';
import { useCurrentMusic } from '@/core/player';
import { layout, radius, space, useColors } from '@/design';
import { useT } from '@/i18n';
import {
    requestPhotoLibraryWriteAccess,
    saveImageToPhotoLibrary,
} from '@/infra/photoLibrary';
import { shareImage } from '@/infra/share';
import { getCurrentWeatherText } from '@/infra/weather';
import { isSameMediaRef, localPathToUri } from '@/utils/media';
import { firstNonBlank } from '@/utils/text';
import { showActionSheetPanel } from '@/widgets/overlays/ActionSheetPanel';
import { showConfirmDialog } from '@/widgets/overlays/ConfirmDialog';
import { showTextPromptPanel } from '@/widgets/overlays/TextPromptPanel';

import {
    cleanPosterText,
    formatPosterDate,
    POSTER_STYLES,
} from './sharePoster/layout';
import { renderSharePoster } from './sharePoster/render';
import { showSharePosterLyricPanel } from './SharePosterLyricPanel';

import type { PosterStyle } from './sharePoster/layout';
import type { SharePosterLyricPick } from './SharePosterLyricPanel';
import type { OverlayProps } from '@/components/overlay';
import type { LyricLine, MusicItem } from '@/types';

export interface SharePosterPayload {
    item: MusicItem;
}

/** 海报画幅 2:3 */
const POSTER_ASPECT = 2 / 3;
/** 海报封顶宽（dp）：再宽就不像一张可分享的卡片 */
const POSTER_MAX_WIDTH = 400;
/** 海报与按钮组的横向外距（dp） */
const HORIZONTAL_PADDING = space['3xl'];
/** 海报上下的呼吸留白（dp）：矮窗口里靠它保证海报与按钮不贴边 */
const VERTICAL_PADDING = space.xl;
/** 自定义页脚文字长度上限（与 config 规则一致） */
const FOOTER_TEXT_MAX_LENGTH = 40;
/**
 * 海报之外的控件总高（dp）：样式 chip 行（含上下内距）+ 歌词/页脚 chip 行 + 按钮行 + 行间距
 * 海报高度受窗口高度约束时要把它扣掉
 */
const CONTROLS_HEIGHT =
    layout.chipHeight +
    space.sm * 2 +
    space.sm +
    layout.chipHeight +
    space.sm +
    layout.controlHeight.md;

/**
 * 海报宽（dp，纯计算）：同时受可用宽、可用高、封顶三者约束
 *
 * 不能写 `width:'100%' + maxWidth + aspectRatio`：Yoga 先按 100% 父宽算出高，再把宽夹到 maxWidth，
 * 高却不跟着缩——父宽一超过 400（平板、手机横屏）海报就成了裁掉两侧的细长条。
 * 可用高扣掉控件区、按钮行、海报与控件的间距、上下呼吸留白后，按画幅折回宽
 */
export function sharePosterWidthFor(
    availableWidth: number,
    availableHeight: number,
): number {
    const byWidth = availableWidth - HORIZONTAL_PADDING * 2;
    const byHeight =
        (availableHeight - CONTROLS_HEIGHT - space.md - VERTICAL_PADDING * 2) *
        POSTER_ASPECT;
    // 不取整：手机上要与旧的 100% − 2×48 逐像素相同（含小数宽）
    return Math.max(0, Math.min(POSTER_MAX_WIDTH, byWidth, byHeight));
}

/**
 * 按钮组宽（dp，纯计算）：只受可用宽与封顶约束，不跟海报一起被高度压缩——
 * 矮窗口里海报可以缩成一小张，两个带文案的按钮不能
 */
export function sharePosterActionsWidthFor(availableWidth: number): number {
    return Math.max(
        0,
        Math.min(POSTER_MAX_WIDTH, availableWidth - HORIZONTAL_PADDING * 2),
    );
}

/** 决定最终显示哪一句歌词：none / auto（当前播放行优先，否则首行）/ 指定行 */
export function resolvePosterLyricIndex(
    pick: SharePosterLyricPick,
    lineCount: number,
    activeIndex: number,
): number {
    if (pick === 'none' || lineCount === 0) {
        return -1;
    }
    if (pick === 'auto') {
        return activeIndex >= 0 ? activeIndex : 0;
    }
    if (pick >= 0 && pick < lineCount) {
        return pick;
    }
    return activeIndex >= 0 ? activeIndex : 0;
}

// 生成失败时的兜底：打包的静态海报图。resolveAssetSource 取其可访问 uri——
// dev 环境是打包器 http 地址，Android release 是 drawable 资源名，iOS release 是本地文件
// 这里处理的是已注册的打包静态资源，解析结果恒存在
const posterImageUri = RNImage.resolveAssetSource(sharePosterImage)!.uri;
const posterCachePath = `${CachesDirectoryPath}/share-poster-preview.jpg`;

/**
 * 拿到兜底海报图片的真实本地文件路径
 *
 * expo-sharing / expo-media-library 只认 file:// 真实文件；Metro 地址需下载落盘，
 * Android release 的 drawable 资源需复制落盘。已缓存过则直接复用
 */
async function resolveFallbackPosterPath(): Promise<string> {
    if (posterImageUri.startsWith('file://')) {
        return posterImageUri;
    }
    if (await exists(posterCachePath)) {
        return posterCachePath;
    }
    if (Platform.OS === 'android' && !posterImageUri.includes('://')) {
        await copyFileRes(`${posterImageUri}.jpg`, posterCachePath);
        return posterCachePath;
    }
    const { statusCode } = await downloadFile({
        fromUrl: posterImageUri,
        toFile: posterCachePath,
    }).promise;
    if (statusCode < 200 || statusCode >= 300) {
        throw new Error(`下载海报图失败：HTTP ${statusCode}`);
    }
    return posterCachePath;
}

function SharePosterPanelView({ payload }: OverlayProps<SharePosterPayload>) {
    const t = useT();
    const colors = useColors();
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const { item } = payload;
    const title = firstNonBlank(item.title) ?? t('media.unknownTitle');
    const artist = firstNonBlank(item.artist);
    const album = firstNonBlank(item.album);
    const artwork = item.artwork;

    const style = (useConfig('sharePoster.style') ?? 'paper') as PosterStyle;
    const footerMode = useConfig('sharePoster.footer') ?? 'date';
    const customFooterText = useConfig('sharePoster.footerText') ?? '';

    const currentMusic = useCurrentMusic();
    const isCurrent =
        currentMusic != null && isSameMediaRef(currentMusic, item);
    const lyricState = useLyric();
    const activeLine = useCurrentLyricLine();
    const [fetchedLines, setFetchedLines] = useState<LyricLine[] | null>(null);
    const [lyricPick, setLyricPick] = useState<SharePosterLyricPick>('auto');
    const [posterPath, setPosterPath] = useState<string>();
    const [rendering, setRendering] = useState(true);
    const [weatherText, setWeatherText] = useState<string>();

    // 页脚选「天气」时才按出口 IP 取一次；失败返回 undefined，页脚回落日期
    useEffect(() => {
        if (footerMode !== 'weather') {
            return;
        }
        let cancelled = false;
        getCurrentWeatherText().then(text => {
            if (!cancelled && text) {
                setWeatherText(text);
            }
        });
        return () => {
            cancelled = true;
        };
    }, [footerMode]);

    // 非当前播放歌：走歌词管理器取这份词并解析；当前歌直接用歌词状态（随播放行更新）
    useEffect(() => {
        if (isCurrent) {
            return;
        }
        let cancelled = false;
        setFetchedLines(null);
        lyric
            .getEffectiveLyric(item)
            .then(result => {
                if (cancelled) {
                    return;
                }
                const raw = result.text?.rawLrc;
                if (!raw) {
                    setFetchedLines([]);
                    return;
                }
                const parsed = parseLyric(raw, {
                    translation: result.text?.translation,
                });
                setFetchedLines(parsed.lines);
            })
            .catch(() => {
                if (!cancelled) {
                    setFetchedLines([]);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [isCurrent, item]);

    const lyricLines = useMemo(() => {
        const source = isCurrent ? lyricState.lines : fetchedLines ?? [];
        return source.filter(
            line => !line.isBackground && line.text.trim().length > 0,
        );
    }, [isCurrent, lyricState.lines, fetchedLines]);

    const activeLyricIndex = useMemo(() => {
        if (!isCurrent || !activeLine.line) {
            return -1;
        }
        return lyricLines.indexOf(activeLine.line);
    }, [isCurrent, activeLine.line, lyricLines]);

    const chosenLyricIndex = resolvePosterLyricIndex(
        lyricPick,
        lyricLines.length,
        activeLyricIndex,
    );
    const chosenLyric =
        chosenLyricIndex >= 0 ? lyricLines[chosenLyricIndex] : undefined;

    const footerText =
        footerMode === 'date'
            ? formatPosterDate(new Date())
            : footerMode === 'weather'
            ? weatherText ?? formatPosterDate(new Date())
            : footerMode === 'custom'
            ? cleanPosterText(customFooterText)
            : undefined;

    // 全屏壳不吃安全区，可用尺寸自己扣
    const availableWidth = width - insets.left - insets.right;
    const posterWidth = sharePosterWidthFor(
        availableWidth,
        height - insets.top - insets.bottom,
    );
    const posterSize = {
        width: posterWidth,
        height: posterWidth / POSTER_ASPECT,
    };
    const actionsWidth = sharePosterActionsWidthFor(availableWidth);

    useEffect(() => {
        let cancelled = false;
        setRendering(true);
        renderSharePoster({
            title,
            artist,
            album,
            artwork,
            style,
            lyric: chosenLyric?.text,
            lyricTranslation: chosenLyric?.translation,
            footer: footerText,
        })
            .then(path => {
                if (!cancelled) {
                    setPosterPath(path);
                    setRendering(false);
                }
            })
            .catch(async ex => {
                console.log(ex);
                try {
                    const fallback = await resolveFallbackPosterPath();
                    if (!cancelled) {
                        setPosterPath(fallback);
                        setRendering(false);
                    }
                } catch (fallbackEx) {
                    console.log(fallbackEx);
                    if (!cancelled) {
                        setRendering(false);
                        showToast(t('feedback.operationFailed'), {
                            type: 'error',
                        });
                    }
                }
            });
        return () => {
            cancelled = true;
        };
    }, [
        title,
        artist,
        album,
        artwork,
        style,
        chosenLyric?.text,
        chosenLyric?.translation,
        footerText,
        t,
    ]);

    const ready = posterPath != null && !rendering;

    const saveImage = async () => {
        if (!posterPath || rendering) {
            return;
        }
        const access = await requestPhotoLibraryWriteAccess();
        if (access !== 'granted') {
            if (access === 'blocked') {
                const go = await showConfirmDialog({
                    title: t('sharePosterPanel.writePermission.title'),
                    message: t('sharePosterPanel.writePermission.message'),
                    confirmText: t(
                        'sharePosterPanel.writePermission.openSettings',
                    ),
                });
                if (go) {
                    await openSettings().catch(() => {});
                }
            } else {
                showToast(t('sharePosterPanel.writePermission.denied'), {
                    type: 'info',
                });
            }
            return;
        }
        try {
            await saveImageToPhotoLibrary(posterPath, 'MusicFree');
            showToast(t('feedback.saved'), { type: 'success' });
        } catch (ex) {
            console.log(ex);
            showToast(t('feedback.operationFailed'), { type: 'error' });
        }
    };

    const sharePoster = async () => {
        if (!posterPath || rendering) {
            return;
        }
        try {
            await shareImage(posterPath, title);
        } catch (ex) {
            console.log(ex);
            showToast(t('feedback.operationFailed'), { type: 'error' });
        }
    };

    const openLyricPicker = async () => {
        const result = await showSharePosterLyricPanel({
            lines: lyricLines.map(line => ({
                text: line.text,
                translation: line.translation,
            })),
            active:
                lyricPick === 'auto' && !isCurrent
                    ? lyricLines.length > 0
                        ? 0
                        : 'none'
                    : lyricPick,
            allowAuto: isCurrent,
        });
        if (result !== undefined) {
            setLyricPick(result);
        }
    };

    const editFooterText = async () => {
        await showTextPromptPanel<string>({
            title: t('sharePosterPanel.footer.customTitle'),
            placeholder: t('sharePosterPanel.footer.customPlaceholder'),
            defaultValue: customFooterText,
            selectTextOnFocus: true,
            maxLength: FOOTER_TEXT_MAX_LENGTH,
            onSubmit: async value => {
                const text = value.trim();
                if (!text) {
                    showToast(t('sharePosterPanel.footer.empty'), {
                        type: 'error',
                    });
                    return { ok: false };
                }
                config.set('sharePoster.footerText', text);
                config.set('sharePoster.footer', 'custom');
                return { ok: true, result: text };
            },
        });
    };

    const openFooterPicker = () => {
        showActionSheetPanel({
            title: t('sharePosterPanel.footer.title'),
            items: [
                {
                    label: t('sharePosterPanel.footer.date'),
                    selected: footerMode === 'date',
                    onPress: () => config.set('sharePoster.footer', 'date'),
                },
                {
                    label: t('sharePosterPanel.footer.weather'),
                    selected: footerMode === 'weather',
                    onPress: () => config.set('sharePoster.footer', 'weather'),
                },
                {
                    label: t('sharePosterPanel.footer.customAction'),
                    value: customFooterText || undefined,
                    selected: footerMode === 'custom',
                    onPress: () => {
                        editFooterText().catch(() => {});
                    },
                },
                {
                    label: t('sharePosterPanel.footer.none'),
                    selected: footerMode === 'none',
                    onPress: () => config.set('sharePoster.footer', 'none'),
                },
            ],
        });
    };

    const footerModeLabel =
        footerMode === 'date'
            ? t('sharePosterPanel.footer.date')
            : footerMode === 'weather'
            ? t('sharePosterPanel.footer.weather')
            : footerMode === 'custom'
            ? t('sharePosterPanel.footer.custom')
            : t('sharePosterPanel.footer.none');

    const styleItems = useMemo(
        () =>
            POSTER_STYLES.map(key => ({
                key,
                label: t(`sharePosterPanel.style.${key}`),
            })),
        [t],
    );

    return (
        <View pointerEvents="box-none" style={styles.root}>
            <View style={[styles.posterFrame, posterSize]}>
                {ready ? (
                    <Image
                        source={localPathToUri(posterPath!)}
                        style={StyleSheet.absoluteFill}
                        transition={0}
                    />
                ) : (
                    <View
                        testID="share-poster-placeholder"
                        style={[
                            styles.placeholder,
                            { backgroundColor: colors.surfaceVariant },
                        ]}
                    >
                        <Spinner size="3xl" color="textSecondary" />
                    </View>
                )}
            </View>
            <View style={[styles.controls, { width: actionsWidth }]}>
                <ChipRow
                    items={styleItems}
                    activeKey={style}
                    onSelect={key =>
                        config.set('sharePoster.style', key as PosterStyle)
                    }
                />
                <View style={styles.chipRow}>
                    <Chip
                        label={t('sharePosterPanel.lyricChip')}
                        onPress={() => {
                            openLyricPicker().catch(() => {});
                        }}
                    />
                    <Chip
                        label={t('sharePosterPanel.footerChip', {
                            mode: footerModeLabel,
                        })}
                        onPress={openFooterPicker}
                    />
                </View>
                <View testID="share-poster-actions" style={styles.buttonGroup}>
                    <Button
                        style={styles.button}
                        tone="neutral"
                        onPress={saveImage}
                        disabled={!ready}
                    >
                        {t('sharePosterPanel.saveImage')}
                    </Button>
                    <Button
                        style={styles.button}
                        tone="primary"
                        onPress={sharePoster}
                        disabled={!ready}
                    >
                        {t('sharePosterPanel.shareImage')}
                    </Button>
                </View>
            </View>
        </View>
    );
}

/** 打开分享海报面板 */
export const showSharePosterPanel = defineFullScreen(SharePosterPanelView, {
    backdropEffect: 'blur',
});

const styles = StyleSheet.create({
    root: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: space.md,
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingVertical: VERTICAL_PADDING,
    },
    // 宽高由 sharePosterWidthFor 现算（确定数值），这里只留形状
    posterFrame: {
        borderRadius: radius.lg,
        overflow: 'hidden',
    },
    placeholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    controls: {
        gap: space.sm,
    },
    chipRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.sm,
    },
    buttonGroup: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: space.md,
    },
    button: {
        flex: 1,
    },
});
