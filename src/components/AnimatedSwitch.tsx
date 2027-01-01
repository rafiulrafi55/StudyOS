import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Replicates the homepage module-switching transition:
 * fade out + slide away (short), then swap content and
 * fade in + slide back (longer). No flicker of old content.
 *
 * Usage: Wrap your screen's content array with this component.
 * activeIndex changes from parent when tab is pressed.
 * children should be an array of React elements, one per tab.
 */
export function AnimatedSwitch({
  activeIndex,
  children,
  fadeOutDuration = 120,
  slideDuration = 120,
  fadeInDuration = 180,
}: {
  activeIndex: number;
  children: React.ReactNode[];
  fadeOutDuration?: number;
  slideDuration?: number;
  fadeInDuration?: number;
}) {
  const [prevIndex, setPrevIndex] = useState(activeIndex);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // When activeIndex changes, trigger transition
  useEffect(() => {
    if (prevIndex === activeIndex) return;

    const direction = activeIndex > prevIndex ? 1 : -1;

    // Fade out and slide away
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: fadeOutDuration,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -direction * 40,
        duration: slideDuration,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Commit the new index immediately
      setPrevIndex(activeIndex);
      // Reset slide position for next transition
      slideAnim.setValue(direction * 40);

      // Fade in and slide back with cubic easing
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: fadeInDuration,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: fadeInDuration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [activeIndex, prevIndex, fadeOutDuration, slideDuration, fadeInDuration, slideAnim, fadeAnim]);

  // Show only the tab matching prevIndex (which was just updated to activeIndex)
  const visibleIndex = prevIndex === activeIndex ? activeIndex : prevIndex;

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: fadeAnim,
        transform: [{ translateX: slideAnim }],
      }}
      testID={`switch-${visibleIndex}`}
    >
      {children[visibleIndex]}
    </Animated.View>
  );
}
