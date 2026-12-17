/**
 * 分享海报页脚选择面板：日期 / 天气 / 自定义文字可多选组合
 */
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { definePanel, showToast } from '@/components/overlay';
import { Button } from '@/components/ui/Button';
import { PanelRow } from '@/components/ui/PanelRow';
import { Text } from '@/components/ui/Text';
import { config } from '@/core/config';
import { space } from '@/design';
import { useT } from '@/i18n';

import { showTextPromptPanel } from './TextPromptPanel';

import type { SharePosterFooterPart } from './sharePoster/layout';
import type { OverlayProps } from '@/components/overlay';

const FOOTER_TEXT_MAX_LENGTH = 40;
const PART_ORDER: readonly SharePosterFooterPart[] = [
    'date',
    'weather',
    'custom',
];

export interface SharePosterFooterPanelPayload {
    selected: readonly SharePosterFooterPart[];
    customText: string;
}

function SharePosterFooterPanelView({
    payload,
    close,
}: OverlayProps<SharePosterFooterPanelPayload, SharePosterFooterPart[]>) {
    const t = useT();
    const [parts, setParts] = useState<SharePosterFooterPart[]>([
        ...payload.selected,
    ]);
    const [customText, setCustomText] = useState(payload.customText);

    const toggle = (part: SharePosterFooterPart) => {
        // 还没有自定义文字时，打开输入框而不是选中一个空项；保存成功后由输入回调把 custom 加进选择
        if (part === 'custom' && !parts.includes('custom') && !customText) {
            editCustomText().catch(() => {});
            return;
        }
        setParts(prev =>
            prev.includes(part)
                ? prev.filter(value => value !== part)
                : [...prev, part],
        );
    };

    const editCustomText = async (): Promise<string | undefined> => {
        return showTextPromptPanel<string>({
            title: t('sharePosterPanel.footer.customTitle'),
            placeholder: t('sharePosterPanel.footer.customPlaceholder'),
            defaultValue: customText,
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
                setCustomText(text);
                setParts(prev =>
                    prev.includes('custom') ? prev : [...prev, 'custom'],
                );
                return { ok: true, result: text };
            },
        });
    };

    const done = () => {
        close(
            [...parts].sort(
                (a, b) => PART_ORDER.indexOf(a) - PART_ORDER.indexOf(b),
            ),
        );
    };

    const customValue = customText || t('sharePosterPanel.footer.customEmpty');

    return (
        <View style={styles.root}>
            <Text
                size="xl"
                weight="bold"
                lineHeight="tight"
                style={styles.title}
            >
                {t('sharePosterPanel.footer.title')}
            </Text>
            <Text size="sm" color="textSecondary" style={styles.hint}>
                {t('sharePosterPanel.footer.hint')}
            </Text>
            <ScrollView style={styles.list}>
                <PanelRow
                    label={t('sharePosterPanel.footer.date')}
                    toggle
                    selected={parts.includes('date')}
                    onPress={() => toggle('date')}
                />
                <PanelRow
                    label={t('sharePosterPanel.footer.weather')}
                    toggle
                    selected={parts.includes('weather')}
                    onPress={() => toggle('weather')}
                />
                <PanelRow
                    label={t('sharePosterPanel.footer.custom')}
                    value={customValue}
                    toggle
                    selected={parts.includes('custom')}
                    onPress={() => toggle('custom')}
                />
                <PanelRow
                    label={t('sharePosterPanel.footer.customAction')}
                    value={customValue}
                    onPress={() => {
                        editCustomText().catch(() => {});
                    }}
                />
                <PanelRow
                    label={t('sharePosterPanel.footer.none')}
                    toggle
                    selected={parts.length === 0}
                    separatorBefore
                    onPress={() => setParts([])}
                />
            </ScrollView>
            <View style={styles.actions}>
                <Button size="lg" onPress={done}>
                    {t('common.done')}
                </Button>
            </View>
        </View>
    );
}

/** 打开页脚选择面板：返回选中的组成项，取消返回 undefined */
export const showSharePosterFooterPanel = definePanel<
    SharePosterFooterPanelPayload,
    SharePosterFooterPart[]
>(SharePosterFooterPanelView);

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
    actions: {
        paddingHorizontal: space.lg,
        paddingTop: space.md,
    },
});
