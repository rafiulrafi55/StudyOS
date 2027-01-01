import React, { useEffect, useRef } from 'react';
import { Animated, BackHandler, Pressable, StatusBar, StyleSheet, Switch, Text, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from './AuthProvider';
import { useTheme } from './ThemeProvider';

type SettingsScreenProps = {
  onClose: () => void;
  onLogin: () => void;
  onNavigate: (screen: string) => void;
};

export function SettingsScreen({ onClose, onLogin, onNavigate }: SettingsScreenProps) {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Student';
  const initials = displayName
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Animation values for staggered entrance
  const profileAnim = useRef(new Animated.Value(0)).current;
  const loginAnim = useRef(new Animated.Value(0)).current;
  const themeAnim = useRef(new Animated.Value(0)).current;
  const notifAnim = useRef(new Animated.Value(0)).current;
  const aboutAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered animation sequence
    Animated.stagger(60, [
      Animated.timing(profileAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(loginAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(themeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(notifAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(aboutAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [profileAnim, loginAnim, themeAnim, notifAnim, aboutAnim]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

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
    <SafeAreaView style={[styles.safeArea, isDark && styles.darkSafeArea]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.header}>
        <Pressable style={[styles.backButton, isDark && styles.darkButton]} onPress={onClose}>
          <Text style={[styles.backText, isDark && styles.darkMuted]}>‹</Text>
        </Pressable>
        <Text style={[styles.headerTitle, isDark && styles.darkText]}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>
      <View style={styles.content}>
        <Animated.View style={createAnimatedStyle(profileAnim)}>
          <View style={[
            styles.profileCard,
            isDark && styles.darkCard,
            user && styles.profileCardWithSpacing,
          ]}>
            <View style={styles.avatar}>
              {user && user.photoURL ? (
                <Image source={{ uri: user.photoURL }} style={{ width: 56, height: 56, borderRadius: 28 }} />
              ) : (
                <Text style={styles.avatarText}>{user ? initials : 'S'}</Text>
              )}
            </View>
            <View style={styles.profileCopy}>
              <Text style={[styles.profileName, isDark && styles.darkText]}>
                {user ? displayName : 'Guest mode'}
              </Text>
              <Text style={[styles.profileEmail, isDark && styles.darkMuted]}>
                {user?.email || 'You are using StudyOS without an account'}
              </Text>
            </View>
          </View>
        </Animated.View>
        {!user && (
          <Animated.View style={createAnimatedStyle(loginAnim)}>
            <Pressable style={[styles.loginButton, { marginBottom: 15 }]} onPress={onLogin}>
              <Text style={styles.loginButtonText}>Log in or create an account</Text>
            </Pressable>
          </Animated.View>
        )}
        <Animated.View style={createAnimatedStyle(themeAnim)}>
          <Pressable style={[styles.settingRow, isDark && styles.darkCard, { marginBottom: 12 }]} onPress={() => onNavigate('theme')}>
            <View style={styles.settingCopy}>
              <Text style={[styles.settingTitle, isDark && styles.darkText]}>Theme</Text>
              <Text style={[styles.settingDescription, isDark && styles.darkMuted]}>
                Customize the appearance, dark mode, and color accents.
              </Text>
            </View>
            <Text style={[styles.chevron, isDark && styles.darkMuted]}>›</Text>
          </Pressable>
        </Animated.View>

        <Animated.View style={createAnimatedStyle(notifAnim)}>
          <Pressable style={[styles.settingRow, isDark && styles.darkCard, { marginBottom: 12 }]} onPress={() => onNavigate('notifications')}>
            <View style={styles.settingCopy}>
              <Text style={[styles.settingTitle, isDark && styles.darkText]}>Notifications</Text>
              <Text style={[styles.settingDescription, isDark && styles.darkMuted]}>
                Manage reminders for your classes, tasks, and exams.
              </Text>
            </View>
            <Text style={[styles.chevron, isDark && styles.darkMuted]}>›</Text>
          </Pressable>
        </Animated.View>

        <Animated.View style={createAnimatedStyle(aboutAnim)}>
          <Pressable style={[styles.settingRow, isDark && styles.darkCard]} onPress={() => onNavigate('about')}>
            <View style={styles.settingCopy}>
              <Text style={[styles.settingTitle, isDark && styles.darkText]}>About StudyOS</Text>
              <Text style={[styles.settingDescription, isDark && styles.darkMuted]}>
                Version information, terms, and privacy policy.
              </Text>
            </View>
            <Text style={[styles.chevron, isDark && styles.darkMuted]}>›</Text>
          </Pressable>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F6F8F5' },
  darkSafeArea: { backgroundColor: '#000000' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 14 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8EFEB', alignItems: 'center', justifyContent: 'center' },
  darkButton: { backgroundColor: '#171717' },
  backText: { color: '#2F6B56', fontSize: 32, lineHeight: 34, fontWeight: '300', marginTop: -5, textAlign: 'center', textAlignVertical: 'center' },
  darkMuted: { color: '#929292' },
  headerTitle: { color: '#18211F', fontSize: 20, fontWeight: '800' },
  darkText: { color: '#FFFFFF' },
  headerSpacer: { width: 40 },
  content: { padding: 22 },
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18 },
  profileCardWithSpacing: { marginBottom: 12 },
  darkCard: { backgroundColor: '#121212', borderColor: '#242424', borderWidth: 1 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#2F6B56', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  profileCopy: { flex: 1, marginLeft: 14 },
  profileName: { color: '#18211F', fontSize: 16, fontWeight: '800' },
  profileEmail: { color: '#78817D', fontSize: 12, marginTop: 5 },
  loginButton: { backgroundColor: '#2F6B56', borderRadius: 15, alignItems: 'center', paddingVertical: 14, marginTop: 12 },
  loginButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  sectionLabel: { color: '#78817D', fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginTop: 30, marginBottom: 10 },
  settingRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 17 },
  settingCopy: { flex: 1, paddingRight: 12 },
  settingTitle: { color: '#18211F', fontSize: 14, fontWeight: '800' },
  settingDescription: { color: '#78817D', fontSize: 11, lineHeight: 16, marginTop: 5 },
  chevron: { color: '#78817D', fontSize: 24, fontWeight: '300' },
});
