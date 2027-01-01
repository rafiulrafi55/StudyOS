import React, { useEffect, useLayoutEffect, useMemo, useState, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Animated, Easing, ActivityIndicator, Pressable, StatusBar, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { CreateItemModal, CreateMode, NewItem } from './src/components/CreateItemModal';
import { BottomTabBar } from './src/components/BottomTabBar';
import { Dashboard } from './src/components/Dashboard';
import { HeroCard } from './src/components/HeroCard';
import { ModuleView } from './src/components/ModuleView';
import { AppHeader } from './src/components/AppHeader';
import { AuthProvider } from './src/components/AuthProvider';
import { AuthScreen } from './src/components/AuthScreen';
import { SettingsScreen } from './src/components/SettingsScreen';
import { OverviewScreen } from './src/components/OverviewScreen';
import { ThemeScreen } from './src/components/ThemeScreen';
import { SubScreen } from './src/components/SubScreen';
import { AboutScreen } from './src/components/AboutScreen';
import { ThemeProvider, useTheme } from './src/components/ThemeProvider';
import { modules } from './src/data/modules';
import { REFRESH_CURTAIN_HEIGHT, styles } from './src/styles';
import { AttendanceRecord, Exam, Grade, Note, ScheduleItem, Task, ModuleKey } from './src/types';

const DATA_STORAGE_KEY = '@studyos/data';

type PersistedData = {
  version: 1;
  tasks: Task[];
  schedule: ScheduleItem[];
  exams: Exam[];
  attendance: AttendanceRecord[];
  notes: Note[];
  grades: Grade[];
};

function isPersistedData(value: unknown): value is PersistedData {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<PersistedData>;
  return data.version === 1
    && Array.isArray(data.tasks)
    && Array.isArray(data.schedule)
    && Array.isArray(data.exams)
    && Array.isArray(data.attendance)
    && Array.isArray(data.notes)
    && Array.isArray(data.grades);
}

function MainApp() {
  const { isDark } = useTheme();
  const [isAuthScreenVisible, setIsAuthScreenVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [activeSettingsScreen, setActiveSettingsScreen] = useState<string | null>(null);
  const [isOverviewVisible, setIsOverviewVisible] = useState(false);
  const [activeModule, setActiveModule] = useState<ModuleKey>('home');
  const [displayModule, setDisplayModule] = useState<ModuleKey>('home');
  const slideAnim = useRef(new Animated.Value(0)).current;
  const slideYAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const refreshRevealAnim = useRef(new Animated.Value(0)).current;
  const refreshDots = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;
  const isRefreshingDashboardRef = useRef(false);
  const prevModuleRef = useRef<ModuleKey>('home');
  const shouldAnimateModuleInRef = useRef(false);
  const shouldAnimateFromSettingsRef = useRef(false);
  const refreshProgress = refreshRevealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const refreshContentOffset = refreshProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, REFRESH_CURTAIN_HEIGHT],
    extrapolate: 'clamp',
  });

  const handleSelectModule = (newModule: ModuleKey) => {
    if (newModule === activeModule) return;
    const modulesKeys = modules.slice(0, 5).map(m => m.key);
    const oldIdx = modulesKeys.indexOf(activeModule);
    const newIdx = modulesKeys.indexOf(newModule);
    const direction = newIdx > oldIdx ? 1 : -1;

    prevModuleRef.current = activeModule;
    fadeAnim.stopAnimation();
    slideAnim.stopAnimation();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -direction * 40,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (!finished) return;

      setActiveModule(newModule);
      slideAnim.setValue(direction * 40);
      shouldAnimateModuleInRef.current = true;
      setDisplayModule(newModule);
    });
  };

  useLayoutEffect(() => {
    if (!shouldAnimateModuleInRef.current) return;
    shouldAnimateModuleInRef.current = false;

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [displayModule, fadeAnim, slideAnim]);

  useLayoutEffect(() => {
    if (!shouldAnimateFromSettingsRef.current) return;
    shouldAnimateFromSettingsRef.current = false;

    // Different animation: fade-in + slide-up (like opening settings screens)
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideYAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isAuthScreenVisible, isSettingsVisible, fadeAnim, slideYAnim]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [createMode, setCreateMode] = useState<CreateMode | null>(null);
  const [isFocusRunning, setIsFocusRunning] = useState(false);
  const [isDataHydrated, setIsDataHydrated] = useState(false);
  const [isRefreshingDashboard, setIsRefreshingDashboard] = useState(false);
  const [refreshStatus, setRefreshStatus] = useState<'idle' | 'refreshing' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (refreshStatus !== 'refreshing') return;

    const animation = Animated.loop(
      Animated.sequence(
        refreshDots.flatMap(dot => [
          Animated.timing(dot, { toValue: 1, duration: 180, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 180, useNativeDriver: true }),
        ]),
      ),
    );
    animation.start();
    return () => animation.stop();
  }, [refreshDots, refreshStatus]);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const storedData = await AsyncStorage.getItem(DATA_STORAGE_KEY);
        if (!storedData) return;

        const parsedData: unknown = JSON.parse(storedData);
        if (!isPersistedData(parsedData)) {
          throw new Error('Stored StudyOS data has an invalid format.');
        }

        if (isMounted) {
          setTasks(parsedData.tasks);
          setSchedule(parsedData.schedule);
          setExams(parsedData.exams);
          setAttendance(parsedData.attendance);
          setNotes(parsedData.notes);
          setGrades(parsedData.grades);
        }
      } catch (error) {
        console.error('Failed to load local StudyOS data:', error);
      } finally {
        if (isMounted) setIsDataHydrated(true);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isDataHydrated) return;

    const data: PersistedData = {
      version: 1,
      tasks,
      schedule,
      exams,
      attendance,
      notes,
      grades,
    };

    AsyncStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data)).catch(error => {
      console.error('Failed to save local StudyOS data:', error);
    });
  }, [attendance, exams, grades, isDataHydrated, notes, schedule, tasks]);

  const activeLabel = useMemo(
    () => modules.find(module => module.key === activeModule)?.label ?? 'Overview',
    [activeModule],
  );

  const toggleTask = (id: string) => {
    setTasks(current => current.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
  };
  const deleteItem = (id: string) => {
    setTasks(current => current.filter(item => item.id !== id));
    setSchedule(current => current.filter(item => item.id !== id));
    setExams(current => current.filter(item => item.id !== id));
    setAttendance(current => current.filter(item => item.id !== id));
    setNotes(current => current.filter(item => item.id !== id));
    setGrades(current => current.filter(item => item.id !== id));
  };
  const saveItem = (item: NewItem) => {
    if ('completed' in item) setTasks(current => [item, ...current]);
    else if ('location' in item) setSchedule(current => [item, ...current]);
    else if ('subject' in item && 'date' in item) setExams(current => [item, ...current]);
    else if ('course' in item) setAttendance(current => [item, ...current]);
    else if ('grade' in item) setGrades(current => [item, ...current]);
    else setNotes(current => [item, ...current]);
  };
  const openCreate = (mode: CreateMode) => {
    setCreateMode(mode);
  };
  const closeCreate = () => {
    setCreateMode(null);
  };
  const openFocus = () => {
    setActiveModule('focus');
  };
  const refreshDashboard = async () => {
    if (isRefreshingDashboardRef.current) return;

    isRefreshingDashboardRef.current = true;
    setIsRefreshingDashboard(true);
    setRefreshStatus('refreshing');
    refreshRevealAnim.stopAnimation();
    const revealAnimation = new Promise<void>(resolve => {
      Animated.spring(refreshRevealAnim, {
        toValue: 1,
        speed: 20,
        bounciness: 4,
        useNativeDriver: true,
      }).start(() => resolve());
    });

    let refreshSucceeded = false;
    try {
      const storedData = await AsyncStorage.getItem(DATA_STORAGE_KEY);
      if (storedData) {
        const parsedData: unknown = JSON.parse(storedData);
        if (!isPersistedData(parsedData)) {
          throw new Error('Stored StudyOS data has an invalid format.');
        }

        setTasks(parsedData.tasks);
        setSchedule(parsedData.schedule);
        setExams(parsedData.exams);
        setAttendance(parsedData.attendance);
        setNotes(parsedData.notes);
        setGrades(parsedData.grades);
      }
      refreshSucceeded = true;
    } catch (error) {
      console.error('Failed to refresh local StudyOS data:', error);
    }

    await revealAnimation;
    setRefreshStatus(refreshSucceeded ? 'success' : 'error');
    await new Promise<void>(resolve => setTimeout(resolve, 750));
    setIsRefreshingDashboard(false);
    Animated.spring(refreshRevealAnim, {
      toValue: 0,
      speed: 18,
      bounciness: 7,
      useNativeDriver: true,
    }).start(() => {
      isRefreshingDashboardRef.current = false;
      setRefreshStatus('idle');
    });
  };
  const closeAuthScreen = () => {
    shouldAnimateFromSettingsRef.current = true;
    fadeAnim.stopAnimation();
    slideYAnim.stopAnimation();
    fadeAnim.setValue(0);
    slideYAnim.setValue(20);
    setIsAuthScreenVisible(false);
  };
  const data = {
    tasks,
    schedule,
    exams,
    attendance,
    notes,
    grades,
  };

  if (!isDataHydrated) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color="#2F6B56" />;
  }

  if (isAuthScreenVisible) {
    return <AuthScreen onClose={closeAuthScreen} />;
  }
  if (isSettingsVisible) {
    if (activeSettingsScreen === 'theme') {
      return <ThemeScreen onClose={() => setActiveSettingsScreen(null)} />;
    }
    if (activeSettingsScreen === 'notifications') {
      return <SubScreen title="Notifications" onClose={() => setActiveSettingsScreen(null)} />;
    }
    if (activeSettingsScreen === 'about') {
      return <AboutScreen onClose={() => setActiveSettingsScreen(null)} />;
    }
    return (
      <SettingsScreen
        onClose={() => {
          shouldAnimateFromSettingsRef.current = true;
          fadeAnim.setValue(0);
          slideYAnim.setValue(20); // Start from 20px below (like AnimatedSettingsContent)
          setIsSettingsVisible(false);
          setActiveSettingsScreen(null);
        }}
        onLogin={() => {
          setIsSettingsVisible(false);
          setActiveSettingsScreen(null);
          setIsAuthScreenVisible(true);
        }}
        onNavigate={(screen) => setActiveSettingsScreen(screen)}
      />
    );
  }
  if (isOverviewVisible) {
    return (
      <OverviewScreen
        tasks={tasks}
        attendance={attendance}
        exams={exams}
        onClose={() => setIsOverviewVisible(false)}
      />
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.darkSafeArea]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.app, isDark && styles.darkApp]}>
        <Animated.View
          style={{ flex: 1, opacity: fadeAnim, transform: [{ translateX: slideAnim }, { translateY: slideYAnim }] }}>
          <Animated.View
            style={[styles.refreshContent, { transform: [{ translateY: refreshContentOffset }] }]}>
            <Animated.ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}>
              <AppHeader
                onLogin={() => setIsAuthScreenVisible(true)}
                onSettings={() => setIsSettingsVisible(true)}
              />
              {displayModule === 'home' && <HeroCard onStartFocus={openFocus} />}
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, isDark && styles.darkSectionTitle]}>{activeLabel}</Text>
                <Pressable onPress={() => setIsOverviewVisible(true)}>
                  <Text style={styles.seeAll}>View overview</Text>
                </Pressable>
              </View>
              {displayModule === 'home' ? (
                <>
                  <Dashboard
                    tasks={tasks}
                    schedule={schedule}
                    exams={exams}
                    attendance={attendance}
                    onToggleTask={toggleTask}
                    onOpenModule={handleSelectModule}
                    onAddTask={() => openCreate('task')}
                  />
                  <Pressable
                    style={[styles.refreshButton, isDark && styles.darkRefreshButton]}
                    onPress={refreshDashboard}
                    disabled={isRefreshingDashboard}
                    accessibilityRole="button"
                    accessibilityLabel="Refresh dashboard"
                    accessibilityState={{ disabled: isRefreshingDashboard, busy: isRefreshingDashboard }}>
                    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M20 7v4h-4M4 17v-4h4M20 11a8 8 0 0 0-14.6-4M4 13a8 8 0 0 0 14.6 4"
                        stroke={isDark ? '#35B99A' : '#2F6B56'}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  </Pressable>
                </>
              ) : (
                <ModuleView
                  module={displayModule}
                  {...data}
                  onToggleTask={toggleTask}
                  onDelete={deleteItem}
                  onAdd={openCreate}
                  isFocusRunning={isFocusRunning}
                  onToggleFocus={() => setIsFocusRunning(current => !current)}
                />
              )}
            </Animated.ScrollView>
          </Animated.View>
        </Animated.View>
        {displayModule === 'home' && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.refreshCurtain,
              isDark && styles.darkRefreshCurtain,
              {
                opacity: refreshProgress,
                transform: [{
                  translateY: refreshProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-REFRESH_CURTAIN_HEIGHT, 0],
                    extrapolate: 'clamp',
                  }),
                }],
              },
            ]}>
            {refreshStatus === 'refreshing' ? (
              <View style={styles.refreshDots}>
                {refreshDots.map((dot, index) => (
                  <Animated.View
                    key={index}
                    style={[
                      styles.refreshDot,
                      isDark && styles.darkRefreshDot,
                      {
                        opacity: dot.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
                        transform: [{
                          scale: dot.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.2] }),
                        }],
                      },
                    ]}
                  />
                ))}
              </View>
            ) : refreshStatus === 'success' || refreshStatus === 'error' ? (
              <View style={styles.refreshStatusRow}>
                <View style={[
                  styles.refreshStatusIcon,
                  refreshStatus === 'error' && styles.refreshErrorIcon,
                ]}>
                  <Text style={styles.refreshStatusIconText}>
                    {refreshStatus === 'success' ? '✓' : '!'}
                  </Text>
                </View>
                <Text style={[styles.refreshText, isDark && styles.darkRefreshText]}>
                  {refreshStatus === 'success' ? 'Up to date' : 'Could not update'}
                </Text>
              </View>
            ) : null}
          </Animated.View>
        )}
        <BottomTabBar activeModule={activeModule} onSelect={handleSelectModule} />
        <CreateItemModal mode={createMode} visible={createMode !== null} onClose={closeCreate} onSave={saveItem} />
      </View>
    </SafeAreaView>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider>
          <MainApp />
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
