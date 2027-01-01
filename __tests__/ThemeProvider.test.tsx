import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from 'react-native';
import { ThemeProvider, useTheme } from '../src/components/ThemeProvider';

function ThemeProbe() {
  const { isDark } = useTheme();
  return <Text>{isDark ? 'dark' : 'light'}</Text>;
}

afterEach(() => {
  jest.restoreAllMocks();
});

test('defaults to dark mode when no preference is saved', async () => {
  jest.spyOn(AsyncStorage, 'getItem').mockResolvedValue(null);
  let renderer: ReturnType<typeof ReactTestRenderer.create> | undefined;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
    await Promise.resolve();
  });

  expect(renderer?.root.findByType(Text).props.children).toBe('dark');
});
