import { GroupTitle, useEnvironment } from '@jobs-rn/shell';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, LayoutAnimation, StyleSheet, View } from 'react-native';
import { SystemSymbol } from './CatalogIcon';

const duration = 350;

export function useReduceCatalogMotion() {
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let attached = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (attached) setReduceMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      attached = false;
      subscription.remove();
    };
  }, []);
  return reduceMotion;
}

export function animateCatalogLayout() {
  LayoutAnimation.configureNext({
    duration,
    update: { type: LayoutAnimation.Types.spring, springDamping: 0.92 },
  });
}

type CatalogSectionProps = Omit<ComponentProps<typeof GroupTitle>, 'chevron'> & {
  reduceMotion: boolean;
  children: ReactNode;
};

export function CatalogSection({ children, reduceMotion, ...heading }: CatalogSectionProps) {
  const { colors } = useEnvironment();
  const { expanded } = heading;
  const [retainRows, setRetainRows] = useState(expanded);
  const progress = useRef(new Animated.Value(expanded ? 1 : 0)).current;
  const previous = useRef(expanded);

  useLayoutEffect(() => {
    const changed = expanded !== previous.current;
    previous.current = expanded;
    if (expanded) setRetainRows(true);
    if (reduceMotion || !changed) {
      progress.setValue(expanded ? 1 : 0);
      if (!expanded) setRetainRows(false);
      return;
    }
    const motion = Animated.timing(progress, {
      toValue: expanded ? 1 : 0,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
      isInteraction: false,
    });
    motion.start(({ finished }) => {
      if (finished && !expanded) setRetainRows(false);
    });
    return () => motion.stop();
  }, [expanded, progress, reduceMotion]);

  const chevron = (
    <Animated.View style={{ transform: [{
      rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }),
    }] }}>
      <SystemSymbol name="chevron.right" fallback="chevron-forward" color={colors.muted} size={15} />
    </Animated.View>
  );

  return (
    <>
      <GroupTitle {...heading} chevron={chevron} />
      {(expanded || retainRows) && (
        <View collapsable={false} pointerEvents={expanded ? 'auto' : 'none'}
          accessibilityElementsHidden={!expanded} importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
          style={[styles.clip, !expanded && styles.closed]}>
          <Animated.View style={[
            styles.rows,
            !expanded && styles.exitRows,
            {
              opacity: progress,
              transform: [
                { perspective: 520 },
                { rotateX: progress.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) },
              ],
            },
          ]}>
            {children}
          </Animated.View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  closed: { height: 0 },
  rows: { paddingVertical: 10, transformOrigin: 'center top' },
  exitRows: { position: 'absolute', top: 0, right: 0, left: 0 },
});
