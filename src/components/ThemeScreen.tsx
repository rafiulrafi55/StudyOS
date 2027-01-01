import React, { useEffect } from 'react';
import { BackHandler, Pressable, StatusBar, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from './ThemeProvider';
import { colors } from '../styles';
import { AnimatedSettingsContent } from './AnimatedSettingsContent';

type ThemeScreenProps = {
  onClose: () => void;
};

export function ThemeScreen({ onClose }: ThemeScreenProps) {
  const { isDark, toggleDarkMode } = useTheme();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.darkSafeArea]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.header}>
        <Pressable style={[styles.backButton, isDark && styles.darkButton]} onPress={onClose}>
          <Text style={[styles.backText, isDark && styles.darkMuted]}>‹</Text>
        </Pressable>
        <Text style={[styles.headerTitle, isDark && styles.darkText]}>Theme</Text>
        <View style={styles.headerSpacer} />
      </View>
      <View style={styles.content}>
        <AnimatedSettingsContent>
          <View style={[styles.settingRow, isDark && styles.darkCard]}>
            <View style={styles.settingCopy}>
              <Text style={[styles.settingTitle, isDark && styles.darkText]}>Dark mode</Text>
              <Text style={[styles.settingDescription, isDark && styles.darkMuted]}>
                Use a pure black theme to save power on AMOLED displays.
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#C9D3CD', true: '#2F6B56' }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Toggle dark mode"
            />
          </View>
        </AnimatedSettingsContent>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  darkSafeArea: { backgroundColor: '#000000' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 14 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8EFEB', alignItems: 'center', justifyContent: 'center' },
  darkButton: { backgroundColor: '#171717' },
  backText: { color: colors.green, fontSize: 32, lineHeight: 34, fontWeight: '300', marginTop: -5, textAlign: 'center', textAlignVertical: 'center' },
  darkMuted: { color: '#929292' },
  headerTitle: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  darkText: { color: '#FFFFFF' },
  headerSpacer: { width: 40 },
  content: { padding: 22 },
  settingRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 17 },
  darkCard: { backgroundColor: '#121212', borderColor: '#242424', borderWidth: 1 },
  settingCopy: { flex: 1, paddingRight: 12 },
  settingTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  settingDescription: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 5 },
});
