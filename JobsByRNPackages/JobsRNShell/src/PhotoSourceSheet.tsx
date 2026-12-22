import { useEffect, useRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEnvironment } from './preferences';
import { Icon } from './ui';

export function PhotoSourceSheet({ visible, onClose, onAlbum, onCamera }: {
  visible: boolean;
  onClose: () => void;
  onAlbum: () => void;
  onCamera: () => void;
}) {
  const { colors, t } = useEnvironment();
  const insets = useSafeAreaInsets();
  const pendingAction = useRef<(() => void) | null>(null);

  function presentSelectedSource() {
    const action = pendingAction.current;
    pendingAction.current = null;
    action?.();
  }

  useEffect(() => {
    if (visible || Platform.OS === 'ios') return;
    const frame = requestAnimationFrame(presentSelectedSource);
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  function select(action: () => void) {
    if (pendingAction.current) return;
    pendingAction.current = action;
    onClose();
  }

  return (
    <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
      visible={visible} transparent animationType="slide"
      statusBarTranslucent navigationBarTranslucent onRequestClose={onClose} onDismiss={presentSelectedSource}>
      <View style={styles.overlay} accessibilityViewIsModal>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
          onPress={onClose} accessible={false} />
        <View style={[styles.panel, { paddingBottom: Math.max(12, insets.bottom) }]}>
          <View style={[styles.group, { backgroundColor: colors.surface }]}>
            <Pressable accessibilityRole="button" testID="jobs.photoSourceSheet.album"
              style={[styles.row, { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}
              onPress={() => select(onAlbum)}>
              <Icon name="images-outline" size={23} color={colors.text} />
              <Text style={[styles.label, { color: colors.text }]}>{t('相册')}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" testID="jobs.photoSourceSheet.camera"
              style={styles.row} onPress={() => select(onCamera)}>
              <Icon name="camera-outline" size={23} color={colors.text} />
              <Text style={[styles.label, { color: colors.text }]}>{t('照相')}</Text>
            </Pressable>
          </View>
          <Pressable accessibilityRole="button" testID="jobs.photoSourceSheet.cancel"
            style={[styles.row, styles.cancel]} onPress={onClose}>
            <Text style={[styles.label, styles.cancelLabel]}>{t('取消')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  panel: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 12, gap: 10 },
  group: { borderRadius: 16, overflow: 'hidden' },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 12, paddingVertical: 10 },
  label: { fontSize: 17, fontWeight: '600', flexShrink: 1, textAlign: 'center' },
  cancel: { backgroundColor: '#B82432', borderRadius: 16 },
  cancelLabel: { color: '#FFFFFF' },
});
