/**
 * 分享海报歌词选择面板：可多选歌词行，或跟随正在播放 / 不显示
 */
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { definePanel, showToast } from '@/components/overlay';
import { Button } from '@/components/ui/Button';
import { PanelRow } from '@/components/ui/PanelRow';
import { Text } from '@/components/ui/Text';
import { space } from '@/design';
import { useT } from '@/i18n';

import { MAX_POSTER_LYRIC_LINES } from './sharePoster/layout';

import type { OverlayProps } from '@/components/overlay';

/** 海报歌词选择：auto=跟随当前播放行（无当前行则取首行）/ none=不显示 / number[]=指定多行（升序） */
export type SharePosterLyricPick = 'auto' | 'none' | number[];

export interface SharePosterLyricPanelPayload {
    lines: readonly { text: string; translation?: string }[];
    active: SharePosterLyricPick;
    /** 是否显示「跟随正在播放」：只有分享的歌就是当前播放歌时才有意义 */
    allowAuto: boolean;
}

function SharePosterLyricPanelView({
    payload,
    close,
}: OverlayProps<SharePosterLyricPanelPayload, SharePosterLyricPick>) {
    const t = useT();
    const [auto, setAuto] = useState(payload.active === 'auto');
    const [selected, setSelected] = useState<number[]>(
        Array.isArray(payload.active) ? payload.active : [],
    );
    /** 区间选词起点（Lyriks 式：第一次点选起点，第二次点选终点） */
    const [anchor, setAnchor] = useState<number | null>(null);

    /**
     * 点行逻辑：
     * - 点已选区间内的行 → 从该行重新选起点
     * - 点相邻行 → 扩展区间
     * - 点区间外 → 以 anchor 为起点选中到该行的连续区间
     */
    const pickLine = (index: number) => {
        setAuto(false);
        if (
            anchor !== null &&
            selected.includes(index) &&
            selected.length > 1
        ) {
            setAnchor(index);
            setSelected([index]);
            return;
        }
        if (anchor === null) {
            setAnchor(index);
            setSelected([index]);
            return;
        }
        if (anchor === index) {
            setAnchor(null);
            setSelected([]);
            return;
        }
        const start = Math.min(anchor, index);
        const end = Math.max(anchor, index);
        if (end - start + 1 > MAX_POSTER_LYRIC_LINES) {
            showToast(
                t('sharePosterPanel.lyricPicker.maxLines', {
                    count: MAX_POSTER_LYRIC_LINES,
                }),
                { type: 'info' },
            );
            return;
        }
        setSelected(
            Array.from(
                { length: end - start + 1 },
                (_, offset) => start + offset,
            ),
        );
    };

    const clear = () => {
        setAuto(false);
        setAnchor(null);
        setSelected([]);
    };

    const done = () => {
        if (auto) {
            close('auto');
        } else {
            close(selected.length > 0 ? selected : 'none');
        }
    };

    return (
        <View style={styles.root}>
            <Text
                size="xl"
                weight="bold"
                lineHeight="tight"
                style={styles.title}
            >
                {t('sharePosterPanel.lyricPicker.title')}
            </Text>
            <Text size="sm" color="textSecondary" style={styles.hint}>
                {t('sharePosterPanel.lyricPicker.hint', {
                    count: MAX_POSTER_LYRIC_LINES,
                })}
            </Text>
            <ScrollView style={styles.list}>
                {payload.allowAuto ? (
                    <PanelRow
                        label={t('sharePosterPanel.lyricPicker.auto')}
                        toggle
                        selected={auto}
                        onPress={() => {
                            setAuto(true);
                            setAnchor(null);
                            setSelected([]);
                        }}
                    />
                ) : null}
                <PanelRow
                    label={t('sharePosterPanel.lyricPicker.none')}
                    toggle
                    selected={!auto && selected.length === 0}
                    onPress={clear}
                />
                {payload.lines.length === 0 ? (
                    <Text size="md" color="textSecondary" style={styles.empty}>
                        {t('sharePosterPanel.lyricPicker.empty')}
                    </Text>
                ) : null}
                {payload.lines.map((line, index) => (
                    <PanelRow
                        key={index}
                        label={`${index + 1}. ${line.text}`}
                        value={line.translation}
                        toggle
                        selected={!auto && selected.includes(index)}
                        onPress={() => pickLine(index)}
                    />
                ))}
            </ScrollView>
            <View style={styles.actions}>
                <Button size="lg" onPress={done}>
                    {t('common.done')}
                </Button>
            </View>
        </View>
    );
}

/** 打开歌词选择面板：返回选中的歌词，取消返回 undefined */
export const showSharePosterLyricPanel = definePanel<
    SharePosterLyricPanelPayload,
    SharePosterLyricPick
>(SharePosterLyricPanelView);

const styles = StyleSheet.create({
    root: {
        flexGrow: 1,
        flexShrink: 1,
    },
    title: {
        paddingHorizontal: space.lg,
    },
    hint: {
        paddingHorizontal: space.lg,
        marginTop: space.xs,
        marginBottom: space.md,
    },
    list: {
        flexGrow: 1,
        flexShrink: 1,
    },
    empty: {
        paddingHorizontal: space.lg,
        paddingVertical: space.md,
    },
    actions: {
        paddingHorizontal: space.lg,
        paddingTop: space.md,
    },
});
