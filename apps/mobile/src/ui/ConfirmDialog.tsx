import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from './components';
import { radius, type, useColors } from './theme';
import { t } from '../i18n';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  confirmTitle: string;
  cancelTitle?: string;
  // Опасное действие — кнопка подтверждения красная
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  // Дополнительное под текстом (например, галочка «Удалить и у собеседника»)
  children?: ReactNode;
};

// Окно подтверждения по центру экрана: вопрос и две кнопки. Тёмная подложка закрывает всё остальное
export function ConfirmDialog({ visible, title, message, confirmTitle, cancelTitle = t('common.cancel'), danger = false, loading = false, onConfirm, onCancel, children }: ConfirmDialogProps) {
  const colors = useColors();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.wrap}>
        <Pressable accessibilityLabel={t('common.close')} style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} onPress={loading ? undefined : onCancel} />
        <View accessibilityRole="alert" style={[styles.dialog, { backgroundColor: colors.card }]}>
          <Text accessibilityRole="header" style={[type.title, styles.center, { color: colors.text }]}>
            {title}
          </Text>
          {message ? <Text style={[type.subhead, styles.center, { color: colors.muted }]}>{message}</Text> : null}
          {children}
          <View style={styles.buttons}>
            <View style={styles.button}>
              <Button size="compact" square variant="secondary" title={cancelTitle} onPress={onCancel} disabled={loading} />
            </View>
            <View style={styles.button}>
              <Button size="compact" square variant={danger ? 'danger' : 'primary'} title={confirmTitle} onPress={onConfirm} loading={loading} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 340, borderRadius: radius.field, borderCurve: 'continuous', padding: 22, gap: 10 },
  center: { textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: 10, paddingTop: 12 },
  button: { flex: 1 },
});
