import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, ViewStyle } from 'react-native';

type AnimatedSettingsContentProps = {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
};

// Layout style props that the wrapper should inherit from each child
const LAYOUT_KEYS = [
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'width',
  'minWidth',
  'maxWidth',
  'height',
  'alignSelf',
] as const;

function extractLayoutStyle(style: StyleProp<ViewStyle> | undefined): ViewStyle {
  if (!style) return {};
  // Flatten the style (could be an array of styles)
  let flattened: ViewStyle = StyleSheet.flatten(style) || {};
  // Only pick layout keys
  const layout: Record<string, unknown> = {};
  for (const key of LAYOUT_KEYS) {
    if (flattened[key] !== undefined) {
      layout[key] = flattened[key];
    }
  }
  return layout as ViewStyle;
}

/**
 * Wraps settings screen content items with staggered fade-in and slide-up animations.
 * Each child element animates in sequence with a configurable delay.
 *
 * The wrapper preserves layout style props from each child, so children keep
 * their intended size inside flex rows and columns.
 *
 * @param children - React elements to animate
 * @param delay - Delay in ms between each element's animation (default: 60ms)
 * @param duration - Duration of each animation in ms (default: 300ms)
 *
 * @example
 * <AnimatedSettingsContent>
 *   <View style={styles.settingRow}>...</View>
 *   <View style={styles.settingRow}>...</View>
 * </AnimatedSettingsContent>
 */
export function AnimatedSettingsContent({
  children,
  delay = 60,
  duration = 300,
}: AnimatedSettingsContentProps) {
  const childrenArray = React.Children.toArray(children).filter(React.isValidElement);
  const childCount = childrenArray.length;

  // Create one Animated.Value per child
  const animValuesRef = useRef<Animated.Value[]>([]);
  // Ensure we have enough animation values
  while (animValuesRef.current.length < childCount) {
    animValuesRef.current.push(new Animated.Value(0));
  }
  const animValues = animValuesRef.current;

  useEffect(() => {
    if (childCount === 0) return;

    // Create stagger animation for all children
    const animations = animValues.slice(0, childCount).map(animValue =>
      Animated.timing(animValue, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      }),
    );

    Animated.stagger(delay, animations).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [childCount, delay, duration]);

  const createAnimatedStyle = (animValue: Animated.Value) => ({
    opacity: animValue,
    transform: [
      {
        translateY: animValue.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
    ],
  });

  return (
    <>
      {childrenArray.map((child, index) => {
        // Extract layout props from child's style so wrapper doesn't break layout
        const childProps = child as React.ReactElement<{ style?: StyleProp<ViewStyle> }>;
        const layoutStyle = extractLayoutStyle(childProps.props?.style);
        return (
          <Animated.View key={index} style={[createAnimatedStyle(animValues[index]), layoutStyle]}>
            {child}
          </Animated.View>
        );
      })}
    </>
  );
}
