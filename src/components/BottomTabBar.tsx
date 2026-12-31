import React, { useRef, useEffect, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { modules } from '../data/modules';
import { styles } from '../styles';
import { ModuleKey } from '../types';
import { useTheme } from './ThemeProvider';

export function BottomTabBar({
  activeModule,
  onSelect,
}: {
  activeModule: ModuleKey;
  onSelect: (module: ModuleKey) => void;
}) {
  const { isDark } = useTheme();
  const [containerWidth, setContainerWidth] = useState(0);
  const pillAnim = useRef(new Animated.Value(0)).current;
  const pillWidthAnim = useRef(new Animated.Value(0)).current;

  const activeIndex = modules.slice(0, 5).findIndex(m => m.key === activeModule);
  const tabWidth = containerWidth / 5;

  useEffect(() => {
    if (containerWidth > 0 && activeIndex !== -1) {
      const targetX = activeIndex * tabWidth + 10;
      const targetWidth = tabWidth - 20;

      Animated.parallel([
        Animated.timing(pillAnim, {
          toValue: targetX,
          duration: 250,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(pillWidthAnim, {
          toValue: targetWidth,
          duration: 250,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [activeIndex, containerWidth, tabWidth, pillAnim, pillWidthAnim]);

  return (
    <View
      style={[styles.tabBar, isDark && styles.darkTabBar]}
      onLayout={(e) => {
        setContainerWidth(e.nativeEvent.layout.width);
      }}>
      {containerWidth > 0 && (
        <Animated.View
          style={[
            styles.tabIndicator,
            isDark && styles.darkTabIndicator,
            {
              left: 0,
              transform: [{ translateX: pillAnim }],
              width: pillWidthAnim,
            },
          ]}
        />
      )}
      {modules.slice(0, 5).map(module => {
        const selected = activeModule === module.key;
        return (
          <Pressable
            key={module.key}
            style={styles.tab}
            onPress={() => onSelect(module.key)}
            accessibilityRole="button"
            accessibilityState={{ selected }}>
            <Text style={[styles.tabIcon, isDark && !selected && styles.darkMuted, selected && styles.tabIconSelected]}>{module.icon}</Text>
            <Text style={[styles.tabLabel, isDark && !selected && styles.darkMuted, selected && styles.tabLabelSelected]}>{module.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
