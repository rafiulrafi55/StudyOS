import React, { useEffect, useState, useRef } from 'react';
import { AppState, Modal, Platform, Pressable, StatusBar, Text, View, Animated, Image } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useAuth } from './AuthProvider';
import { useTheme } from './ThemeProvider';
import { colors, styles } from '../styles';

export function getGreeting(date: Date) {
  const hour = date.getHours();
  if (hour >= 6 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 15) return 'Good noon';
  if (hour >= 15 && hour < 18) return 'Good afternoon';
  if (hour >= 18 && hour < 21) return 'Good evening';
  return 'Good night';
}

function getFormattedDate(now: Date) {
  const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const months = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  const day = days[now.getDay()];
  const date = now.getDate();
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  return `${day}, ${date} ${month} ${year}`;
}

type AppHeaderProps = {
  onLogin: () => void;
  onSettings: () => void;
};

function getInitials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function GuestAvatar() {
  return (
    <View style={styles.guestAvatarIcon}>
      <View style={styles.guestAvatarHead} />
      <View style={styles.guestAvatarBody} />
    </View>
  );
}

function SettingsIcon({ color }: { color: string }) {
  return (
    <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.56a2 2 0 0 1-1 1.72l-.15.1a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <Path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
    </Svg>
  );
}

function LogoutIcon({ color }: { color: string }) {
  return (
    <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <Path d="M16 17l5-5-5-5" />
      <Path d="M21 12H9" />
    </Svg>
  );
}

export function AppHeader({ onLogin, onSettings }: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const { isDark } = useTheme();
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const holdAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const updateCurrentTime = () => setCurrentTime(new Date());
    const interval = setInterval(updateCurrentTime, 60_000);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') updateCurrentTime();
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  const openMenu = () => {
    setIsProfileOpen(true);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeMenu = (callback?: () => void) => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsProfileOpen(false);
      if (callback) callback();
    });
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Student';
  const initials = getInitials(displayName);
  const profileTopOffset =
    (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 44) + 22 + 43 + 20;

  const handleSettings = () => {
    setIsProfileOpen(false);
    onSettings();
  };

  const handleLogin = () => {
    setIsProfileOpen(false);
    onLogin();
  };

  const startHold = () => {
    holdAnim.setValue(0);
    Animated.timing(holdAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        setIsConfirmOpen(false);
        setIsProfileOpen(false);
        signOut();
      }
    });
  };

  const cancelHold = () => {
    holdAnim.stopAnimation();
    Animated.timing(holdAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  return (
    <>
      <View style={[styles.header, isDark && styles.darkHeader]}>
        <View>
          <Text style={[styles.eyebrow, isDark && styles.darkMuted]}>{getFormattedDate(currentTime)}</Text>
          <Text style={[styles.greeting, isDark && styles.darkText]}>{getGreeting(currentTime)}, {displayName.split(' ')[0]}</Text>
        </View>
        <Pressable
          style={styles.avatar}
          accessibilityLabel="Open profile"
          accessibilityRole="button"
          onPress={openMenu}>
          {user && user.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={{ width: 43, height: 43, borderRadius: 22 }} />
          ) : user ? (
            <Text style={styles.avatarText}>{initials}</Text>
          ) : (
            <GuestAvatar />
          )}
        </Pressable>
      </View>
      <Modal
        visible={isProfileOpen}
        transparent
        animationType="none"
        onRequestClose={() => closeMenu()}>
        <Pressable
          style={[styles.profileBackdrop, { paddingTop: profileTopOffset }]}
          onPress={() => closeMenu()}
          accessibilityLabel="Close profile menu">
          <Animated.View style={[
            styles.profileMenu,
            isDark && styles.darkProfileMenu,
            {
              transform: [
                { scale: scaleAnim },
              ],
              transformOrigin: 'top right',
              opacity: fadeAnim
            }
          ]}>
            {user ? (
              <Pressable
                style={styles.profileAvatar}
                onPress={() => closeMenu()}
                accessibilityLabel="Open profile"
                accessibilityRole="button">
                {user.photoURL ? (
                  <Image source={{ uri: user.photoURL }} style={{ width: 58, height: 58, borderRadius: 29 }} />
                ) : (
                  <Text style={styles.profileAvatarText}>{initials}</Text>
                )}
              </Pressable>
            ) : (
              <View style={styles.profileAvatar}>
                <GuestAvatar />
              </View>
            )}
            {user ? (
              <>
                <Text style={[styles.profileName, isDark && styles.darkProfileName]}>{displayName}</Text>
                <Text style={[styles.profileEmail, isDark && styles.darkProfileEmail]}>{user.email}</Text>
              </>
            ) : (
              <Pressable
                style={styles.profileLoginButton}
                onPress={() => closeMenu(handleLogin)}
                accessibilityRole="button">
                <Text style={styles.profileLoginText}>Login</Text>
              </Pressable>
            )}
            <View style={styles.profileDivider} />
            <Pressable
              style={styles.profileAction}
              onPress={() => closeMenu(handleSettings)}
              accessibilityRole="button">
              <View style={[styles.profileActionIcon, { justifyContent: 'center', alignItems: 'center' }]}>
                <SettingsIcon color={isDark ? '#FFFFFF' : colors.muted} />
              </View>
              <Text style={[styles.profileActionText, isDark && styles.darkProfileActionText]}>Settings</Text>
            </Pressable>
            {user && (
              <Pressable
                style={styles.profileAction}
                onPress={() => {
                  closeMenu(() => setIsConfirmOpen(true));
                }}
                accessibilityRole="button">
                <View style={[styles.profileActionIcon, { justifyContent: 'center', alignItems: 'center' }]}>
                  <LogoutIcon color={isDark ? '#FFFFFF' : colors.muted} />
                </View>
                <Text style={[styles.profileActionText, isDark && styles.darkProfileActionText]}>Log out</Text>
              </Pressable>
            )}
          </Animated.View>
        </Pressable>
      </Modal>

      <Modal
        visible={isConfirmOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsConfirmOpen(false)}>
        <Pressable
          style={styles.confirmModalContainer}
          onPress={() => setIsConfirmOpen(false)}>
          <Pressable
            style={[styles.confirmModalContent, isDark && styles.darkCard]}
            onPress={(e) => e.stopPropagation()}>
            <Text style={[styles.confirmModalTitle, isDark && styles.darkText]}>Sign Out</Text>
            <Text style={styles.confirmModalMessage}>Press and hold below to confirm logout</Text>
            <Pressable
              onPressIn={startHold}
              onPressOut={cancelHold}
              style={styles.holdToConfirmArea}>
              <Animated.View
                style={[
                  styles.holdToConfirmFill,
                  {
                    width: holdAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
              <Text style={styles.holdToConfirmText}>Hold to Logout</Text>
            </Pressable>
            <Pressable
              style={[styles.providerModalCancel, { marginTop: 16 }]}
              onPress={() => setIsConfirmOpen(false)}>
              <Text style={styles.providerModalCancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
