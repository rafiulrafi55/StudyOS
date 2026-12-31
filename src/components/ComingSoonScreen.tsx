import React, { useEffect } from 'react';
import { BackHandler, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from './ThemeProvider';
import { colors } from '../styles';

type ComingSoonScreenProps = {
  title: string;
  onClose: () => void;
};

export function ComingSoonScreen({ title, onClose }: ComingSoonScreenProps) {
  const { isDark } = useTheme();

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
        <Text style={[styles.headerTitle, isDark && styles.darkText]}>{title}</Text>
        <View style={styles.headerSpacer} />
      </View>
      <View style={styles.content}>
        <Text style={[styles.infoText, isDark && styles.darkText]}>Coming Soon</Text>
        <Text style={[styles.subText, isDark && styles.darkMuted]}>This feature is currently under development.</Text>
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
  content: { padding: 22, flex: 1, justifyContent: 'center', alignItems: 'center' },
  infoText: { fontSize: 22, fontWeight: '800', textAlign: 'center', color: colors.ink, marginBottom: 8 },
  subText: { fontSize: 13, textAlign: 'center', color: colors.muted }
});
