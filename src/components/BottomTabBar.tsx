import React, { useRef, useEffect, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { modules } from '../data/modules';
import { styles } from '../styles';
import { ModuleKey } from '../types';
import { useTheme } from './ThemeProvider';

function TabIcon({ module, selected, isDark }: { module: ModuleKey; selected: boolean; isDark: boolean }) {
  const stroke = selected ? '#FFFFFF' : (isDark ? '#929292' : '#89938D');
  const accent = selected ? '#A9D7B7' : 'none';

  return (
    <Svg width={23} height={23} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {module === 'home' && (
        <>
          <Path d="m3.5 10 8.5-7 8.5 7" />
          <Path d="M5.5 9v11h13V9" />
          <Path d="M10 20v-6h4v6" fill={accent} />
        </>
      )}
      {module === 'schedule' && (
        <>
          <Rect x="4" y="5" width="16" height="16" rx="3" />
          <Path d="M8 3v4M16 3v4M4 10h16" />
          <Path d="M8 14h2M14 14h2M8 17h2" />
          {selected && <Rect x="13.5" y="16" width="3" height="3" rx="1" fill={stroke} stroke="none" />}
        </>
      )}
      {module === 'assignments' && (
        <>
          <Circle cx="12" cy="12" r="9" fill={accent} />
          <Path d="m8 12 2.5 2.5L16.5 9" />
        </>
      )}
      {module === 'exams' && (
        <>
          <Path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
          <Path d="M14 4v4h4M9 13h6M9 17h6" />
          {selected && <Circle cx="9" cy="9" r="1" fill={stroke} stroke="none" />}
        </>
      )}
      {module === 'attendance' && (
        <>
          <Circle cx="12" cy="12" r="9" />
          <Path d="M12 3a9 9 0 0 1 9 9h-9Z" fill={accent} />
          <Path d="M12 7v5l3.5 2" />
        </>
      )}
    </Svg>
  );
}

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
            <TabIcon module={module.key} selected={selected} isDark={isDark} />
            <Text style={[styles.tabLabel, isDark && styles.darkMuted, selected && styles.tabLabelSelected]}>{module.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
