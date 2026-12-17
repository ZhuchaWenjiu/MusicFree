/**
 * 分享海报歌词选择面板：列出当前歌曲的主歌词行，单选一句 / 跟随正在播放 / 不显示
 */
import { ScrollView, StyleSheet, View } from 'react-native';

import { definePanel } from '@/components/overlay';
import { PanelRow } from '@/components/ui/PanelRow';
import { Text } from '@/components/ui/Text';
import { space } from '@/design';
import { useT } from '@/i18n';

import type { OverlayProps } from '@/components/overlay';

/** 海报歌词选择：auto=跟随当前播放行（无当前行则取首行）/ none=不显示 / number=指定行下标 */
export type SharePosterLyricPick = 'auto' | 'none' | number;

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
            <ScrollView style={styles.list}>
                {payload.allowAuto ? (
                    <PanelRow
                        label={t('sharePosterPanel.lyricPicker.auto')}
                        selected={payload.active === 'auto'}
                        onPress={() => close('auto')}
                    />
                ) : null}
                <PanelRow
                    label={t('sharePosterPanel.lyricPicker.none')}
                    selected={payload.active === 'none'}
                    onPress={() => close('none')}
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
                        selected={payload.active === index}
                        onPress={() => close(index)}
                    />
                ))}
            </ScrollView>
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
});
