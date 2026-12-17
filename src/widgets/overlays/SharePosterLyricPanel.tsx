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

    const toggleLine = (index: number) => {
        setAuto(false);
        setSelected(prev => {
            if (prev.includes(index)) {
                return prev.filter(value => value !== index);
            }
            if (prev.length >= MAX_POSTER_LYRIC_LINES) {
                showToast(
                    t('sharePosterPanel.lyricPicker.maxLines', {
                        count: MAX_POSTER_LYRIC_LINES,
                    }),
                    { type: 'info' },
                );
                return prev;
            }
            return [...prev, index].sort((a, b) => a - b);
        });
    };

    const clear = () => {
        setAuto(false);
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
                {t('sharePosterPanel.lyricPicker.maxLines', {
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
                        label={line.text}
                        value={line.translation}
                        toggle
                        selected={!auto && selected.includes(index)}
                        onPress={() => toggleLine(index)}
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
