import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEnvironment } from '@jobs-rn/shell';
import type { JobsAdvancedMessageAction, JobsAdvancedMessageItem } from './models';

const actionWidth = 82;

export function SwipeRow({ item, open, onOpenChange, actions, children }: {
  item: JobsAdvancedMessageItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: readonly JobsAdvancedMessageAction[];
  children: ReactNode;
}) {
  const { colors } = useEnvironment();
  const [width, setWidth] = useState(0);
  const offset = useRef(new Animated.Value(0)).current;
  const revealWidth = Math.min(Math.floor(width * 0.82), actions.length * actionWidth);

  const gesture = useMemo(() => {
    const animate = (next: boolean) => {
      Animated.timing(offset, {
        toValue: next ? -revealWidth : 0,
        duration: 170,
        useNativeDriver: true,
      }).start();
    };
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, movement) => revealWidth > 0 && Math.abs(movement.dx) > 10
        && Math.abs(movement.dx) > Math.abs(movement.dy) * 1.3 && (open || movement.dx < 0),
      onPanResponderGrant: () => offset.stopAnimation(),
      onPanResponderMove: (_, movement) => {
        offset.setValue(Math.max(-revealWidth, Math.min(0, (open ? -revealWidth : 0) + movement.dx)));
      },
      onPanResponderRelease: (_, movement) => {
        const shouldOpen = open ? movement.dx < 24 : movement.dx < -32;
        onOpenChange(shouldOpen);
        animate(shouldOpen);
      },
      onPanResponderTerminate: () => animate(open),
      onPanResponderTerminationRequest: () => true,
    });
  }, [offset, open, onOpenChange, revealWidth]);

  useEffect(() => {
    Animated.timing(offset, {
      toValue: open ? -revealWidth : 0,
      duration: 170,
      useNativeDriver: true,
    }).start();
    return () => offset.stopAnimation();
  }, [offset, open, revealWidth]);

  return (
    <View style={styles.frame} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      {revealWidth > 0 && (
        <View style={[styles.reveal, { width: revealWidth }]} pointerEvents={open ? 'auto' : 'none'}
          accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}>
          <ScrollView horizontal showsHorizontalScrollIndicator={actions.length * actionWidth > revealWidth}
            scrollEnabled={actions.length * actionWidth > revealWidth} contentContainerStyle={styles.actions}>
            {actions.map(action => (
              <Pressable key={action.id} accessibilityRole="button" accessibilityLabel={action.title}
                testID={`jobs.advancedMessages.swipe.${item.id}.${action.id}`}
                style={[styles.action, { backgroundColor: action.destructive ? colors.danger : colors.raised }]}
                onPress={() => {
                  onOpenChange(false);
                  action.onPress(item);
                }}>
                <Text style={[styles.actionLabel, { color: action.destructive ? colors.accentText : colors.text }]}>{action.title}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
      <Animated.View style={{ transform: [{ translateX: offset }] }} {...gesture.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  reveal: { position: 'absolute', top: 0, bottom: 0, right: 0 },
  actions: { flexGrow: 1, alignItems: 'stretch' },
  action: { width: actionWidth, minHeight: 48, paddingHorizontal: 6, justifyContent: 'center', alignItems: 'center' },
  actionLabel: { textAlign: 'center', fontWeight: '600' },
});
