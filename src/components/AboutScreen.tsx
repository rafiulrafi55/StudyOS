import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, StatusBar, StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from './ThemeProvider';
import { colors } from '../styles';
import { AnimatedSettingsContent } from './AnimatedSettingsContent';
import { AnimatedSwitch } from './AnimatedSwitch';

type TabKey = 'about' | 'privacy' | 'terms';

type AboutScreenProps = {
  onClose: () => void;
};

const TAB_KEYS: TabKey[] = ['about', 'privacy', 'terms'];

export function AboutScreen({ onClose }: AboutScreenProps) {
  const { isDark } = useTheme();
  // Map string tab to numeric index for AnimatedSwitch
  const [tab, setTab] = useState<'about' | 'privacy' | 'terms'>('about');
  const tabIndex = TAB_KEYS.indexOf(tab);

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
        <Text style={[styles.headerTitle, isDark && styles.darkText]}>About StudyOS</Text>
        <View style={styles.headerSpacer} />
      </View>
      <View style={styles.tabRow}>
        <AnimatedSettingsContent>
          <Pressable style={[styles.tabBtn, isDark && styles.darkTabBtn, tab === 'about' && (isDark ? styles.darkTabBtnActive : styles.tabBtnActive)]} onPress={() => setTab('about')}>
            <Text style={[styles.tabBtnText, isDark && styles.darkTabBtnText, tab === 'about' && (isDark ? styles.darkTabBtnTextActive : styles.tabBtnTextActive)]}>Overview</Text>
          </Pressable>
          <Pressable style={[styles.tabBtn, isDark && styles.darkTabBtn, tab === 'privacy' && (isDark ? styles.darkTabBtnActive : styles.tabBtnActive)]} onPress={() => setTab('privacy')}>
            <Text style={[styles.tabBtnText, isDark && styles.darkTabBtnText, tab === 'privacy' && (isDark ? styles.darkTabBtnTextActive : styles.tabBtnTextActive)]}>Privacy</Text>
          </Pressable>
          <Pressable style={[styles.tabBtn, isDark && styles.darkTabBtn, tab === 'terms' && (isDark ? styles.darkTabBtnActive : styles.tabBtnActive)]} onPress={() => setTab('terms')}>
            <Text style={[styles.tabBtnText, isDark && styles.darkTabBtnText, tab === 'terms' && (isDark ? styles.darkTabBtnTextActive : styles.tabBtnTextActive)]}>Terms</Text>
          </Pressable>
        </AnimatedSettingsContent>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AnimatedSwitch
          activeIndex={tabIndex}
          children={[
            tab === 'about' && (
              <View style={[styles.card, isDark && styles.darkCard]}>
                <Text style={[styles.cardTitle, isDark && styles.darkText]}>StudyOS - 0.0.2</Text>
                <Text style={[styles.cardBody, isDark && styles.darkMuted]}>
                  StudyOS is your all-in-one student workspace designed to organize your schedule, tasks, exams, attendance, and notes with lightning speed and elegant design.
                </Text>
                <Text style={[styles.cardFooter, isDark && styles.darkMuted]}>© 2027 StudyOS Inc. All rights reserved.</Text>
              </View>
            ),
            tab === 'privacy' && (
              <View style={[styles.card, isDark && styles.darkCard]}>
                <Text style={[styles.cardTitle, isDark && styles.darkText]}>Privacy Policy</Text>
                <Text style={[styles.cardBody, isDark && styles.darkMuted]}>
                  Your privacy is extremely important to us. StudyOS stores your academic data securely on your device using local storage and encrypted cloud sync when authenticated. We never sell or share your personal data with third-party advertisers.
                </Text>
              </View>
            ),
            tab === 'terms' && (
              <View style={[styles.card, isDark && styles.darkCard]}>
                <Text style={[styles.cardTitle, isDark && styles.darkText]}>Terms of Service</Text>
                <Text style={[styles.cardBody, isDark && styles.darkMuted]}>
                  By using StudyOS, you agree to use the application for academic and productivity purposes. The software is provided as-is without warranties of any kind. We continuously work to improve stability and reliability.
                </Text>
              </View>
            ),
          ]}
          fadeOutDuration={180}
          slideDuration={180}
          fadeInDuration={260}
        />
      </ScrollView>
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
  tabRow: { flexDirection: 'row', paddingHorizontal: 22, marginBottom: 16, gap: 8, width: '100%' },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12, backgroundColor: '#E8EFEB', minHeight: 40 },
  darkTabBtn: { backgroundColor: '#1C1C1C' },
  darkTabBtnActive: { backgroundColor: '#222222' },
  tabBtnActive: { backgroundColor: '#D4E2DB' },
  tabBtnText: { color: colors.muted, fontSize: 13, fontWeight: '700', textAlign: 'center', width: '100%' },
  darkTabBtnText: { color: '#929292' },
  tabBtnTextActive: { color: colors.ink },
  darkTabBtnTextActive: { color: '#FFFFFF' },
  content: { padding: 22, paddingTop: 0 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 },
  darkCard: { backgroundColor: '#121212', borderColor: '#242424', borderWidth: 1 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: colors.ink, marginBottom: 10 },
  cardBody: { fontSize: 13, lineHeight: 20, color: colors.muted },
  cardFooter: { fontSize: 11, color: colors.muted, marginTop: 20 }
});
