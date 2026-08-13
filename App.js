import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import appConfig from './app.json';
import { achievements, lessons, student } from './src/data';

const colors = {
  ink: '#17261F',
  muted: '#6E7B75',
  paper: '#F7F8F3',
  white: '#FFFFFF',
  green: '#256F58',
  greenDark: '#174E3D',
  line: '#E3E8E1',
  yellow: '#FFD15C',
  coral: '#EF7868',
};

const themes = {
  light: { key: 'light', label: 'Light', paper: '#F7F8F3', surface: '#FFFFFF', accent: '#256F58', accentDark: '#174E3D', tint: '#DDEFE7' },
  mint: { key: 'mint', label: 'Mint', paper: '#EEF7F2', surface: '#FCFFFD', accent: '#28765D', accentDark: '#15503D', tint: '#CFEADF' },
  ocean: { key: 'ocean', label: 'Ocean', paper: '#EEF6F8', surface: '#FCFEFF', accent: '#2E7180', accentDark: '#205460', tint: '#D5EBF0' },
};

const navItems = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'schedule', label: 'Schedule', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'progress', label: 'Progress', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
  { key: 'settings', label: 'Settings', icon: 'settings-outline', activeIcon: 'settings' },
];

function IconButton({ name, onPress, label, badge }) {
  return (
    <Pressable accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <Ionicons name={name} size={21} color={colors.ink} />
      {badge ? <View style={styles.notificationDot} /> : null}
    </Pressable>
  );
}

function Avatar({ initials, size = 44, color = colors.green }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.32 }]}>{initials}</Text>
    </View>
  );
}

function SideNavigation({ active, onChange, theme }) {
  return (
    <View style={styles.sidebar}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={styles.brandMark}>
          <Ionicons name="sparkles" size={23} color={colors.greenDark} />
        </View>
        <Text style={styles.brandName}>Online Class</Text>
      </View>
      <View style={styles.sideNavItems}>
        {navItems.map((item) => {
          const selected = active === item.key;
          return (
            <Pressable key={item.key} onPress={() => onChange(item.key)} style={[styles.sideNavItem, selected && { backgroundColor: theme.tint }]}>
              <Ionicons name={selected ? item.activeIcon : item.icon} size={22} color={selected ? theme.accentDark : colors.muted} />
              <Text style={[styles.sideNavText, selected && { color: theme.accentDark, fontWeight: '800' }]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.sidebarProfile}>
        <Avatar initials={student.initials} size={40} />
        <View style={styles.flexOne}>
          <Text style={styles.profileName} numberOfLines={1}>{student.fullName}</Text>
          <Text style={styles.profileRole}>Student</Text>
        </View>
      </View>
    </View>
  );
}

function BottomNavigation({ active, onChange, theme }) {
  return (
    <View style={styles.bottomNav}>
      {navItems.map((item) => {
        const selected = active === item.key;
        return (
          <Pressable key={item.key} onPress={() => onChange(item.key)} style={styles.bottomNavItem}>
            <View style={[styles.bottomIconWrap, selected && { backgroundColor: theme.tint }]}>
              <Ionicons name={selected ? item.activeIcon : item.icon} size={21} color={selected ? theme.accentDark : colors.muted} />
            </View>
            <Text style={[styles.bottomNavText, selected && { color: theme.accentDark, fontWeight: '800' }]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function PageHeader({ title, subtitle }) {
  return (
    <View style={styles.pageHeader}>
      <View style={styles.flexOne}>
        <Text style={styles.pageTitle}>{title}</Text>
        {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
      </View>
      <IconButton name="notifications-outline" label="Notifications" badge onPress={() => Alert.alert('All caught up', 'You have no new notifications.')} />
    </View>
  );
}

function PrimaryButton({ children, onPress, icon = 'arrow-forward', disabled = false, secondary = false }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.primaryButton, secondary && styles.secondaryButton, disabled && styles.disabledButton, pressed && styles.pressed]}>
      <Text style={[styles.primaryButtonText, secondary && styles.secondaryButtonText]}>{children}</Text>
      <Ionicons name={icon} size={18} color={secondary ? colors.greenDark : colors.white} />
    </Pressable>
  );
}

function UpcomingLesson({ lesson, onOpen, compact }) {
  return (
    <LinearGradient colors={['#FFE18A', '#FFD15C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.heroLesson, compact && styles.heroLessonCompact]}>
      <View style={styles.heroCopy}>
        <View style={styles.pill}><Text style={styles.pillText}>UP NEXT</Text></View>
        <Text style={styles.heroCourse}>{lesson.course}</Text>
        <Text style={styles.heroTitle}>{lesson.title}</Text>
        <View style={styles.lessonMetaRow}>
          <View style={styles.metaItem}><Ionicons name="time-outline" size={18} color={colors.ink} /><Text style={styles.metaText}>{lesson.dateLabel}, {lesson.time}</Text></View>
          <View style={styles.metaItem}><Ionicons name="hourglass-outline" size={18} color={colors.ink} /><Text style={styles.metaText}>{lesson.duration} min</Text></View>
        </View>
        <View style={styles.teacherRow}>
          <Avatar initials={lesson.teacherInitials} size={38} color="#D95E55" />
          <Text style={styles.teacherText}>{lesson.teacher}</Text>
        </View>
        <View style={styles.heroButtonWrap}><PrimaryButton onPress={() => onOpen(lesson)}>Get ready</PrimaryButton></View>
      </View>
      {!compact ? (
        <View style={styles.heroArt}>
          <View style={styles.artSun} />
          <Image source={{ uri: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=700&q=80' }} resizeMode="contain" style={styles.heroImage} />
        </View>
      ) : null}
    </LinearGradient>
  );
}

function HomeScreen({ onOpen, compact }) {
  const nextLesson = lessons[0];
  return (
    <ScrollView contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={true}>
      <PageHeader title={`Welcome back, ${student.firstName}`} subtitle="Ready for your next adventure?" />
      <UpcomingLesson lesson={nextLesson} onOpen={onOpen} compact={compact} />
      <View style={[styles.sectionRow, compact && styles.sectionRowCompact]}>
        <View style={[styles.sectionColumn, styles.flexTwo]}>
          <View style={styles.sectionHeadingRow}>
            <Text style={styles.sectionTitle}>Coming up</Text>
            <Pressable><Text style={styles.textLink}>View schedule</Text></Pressable>
          </View>
          <View style={[styles.card, compact && styles.sectionRowCompact]}>
            {lessons.slice(1).map((lesson, index) => (
              <Pressable key={lesson.id} onPress={() => onOpen(lesson)} style={[styles.lessonListItem, index > 0 && styles.listDivider]}>
                <View style={[styles.dateTile, { backgroundColor: lesson.accent }]}><Text style={styles.dateTileDay}>{lesson.dateLabel}</Text><Text style={styles.dateTileTime}>{lesson.time}</Text></View>
                <View style={styles.flexOne}><Text style={styles.listTitle}>{lesson.title}</Text><Text style={styles.listSubtitle}>{lesson.unit} · {lesson.teacher}</Text></View>
                <Ionicons name="chevron-forward" size={20} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        </View>
        <View style={[styles.sectionColumn, styles.flexOne]}>
          <Text style={styles.sectionTitle}>Your week</Text>
          <View style={[styles.card, styles.weekCard]}>
            <View style={styles.streakIcon}><Ionicons name="flame" size={27} color="#D96631" /></View>
            <Text style={styles.streakValue}>{student.streak}</Text>
            <Text style={styles.streakLabel}>day learning streak</Text>
            <View style={styles.weekDays}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <View key={`${day}-${index}`} style={[styles.dayDot, index < student.streak && styles.dayDotActive]}><Text style={[styles.dayText, index < student.streak && styles.dayTextActive]}>{day}</Text></View>)}</View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function ScheduleScreen({ onOpen }) {
  const [filter, setFilter] = useState('All');
  const filteredLessons = filter === 'All' ? lessons : lessons.filter((lesson) => filter === 'Upcoming' ? lesson.status !== 'completed' : lesson.status === 'completed');
  return (
    <ScrollView contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
      <PageHeader title="My schedule" subtitle="Your classes, all in one place." />
      <View style={styles.segmentedControl}>
        {['All', 'Upcoming', 'Completed'].map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={[styles.segment, filter === item && styles.segmentActive]}><Text style={[styles.segmentText, filter === item && styles.segmentTextActive]}>{item}</Text></Pressable>)}
      </View>
      <View style={styles.scheduleList}>
        {filteredLessons.map((lesson) => (
          <Pressable key={lesson.id} onPress={() => onOpen(lesson)} style={styles.scheduleCard}>
            <View style={[styles.scheduleAccent, { backgroundColor: lesson.accent }]} />
            <View style={styles.scheduleDate}><Text style={styles.scheduleDay}>{lesson.dateLabel}</Text><Text style={styles.scheduleTime}>{lesson.time}</Text></View>
            <View style={styles.flexOne}><View style={styles.statusRow}><Text style={styles.listTitle}>{lesson.title}</Text>{lesson.status === 'completed' ? <View style={styles.completedPill}><Text style={styles.completedText}>Completed</Text></View> : null}</View><Text style={styles.listSubtitle}>{lesson.course} · {lesson.unit}</Text><View style={styles.teacherInline}><Avatar initials={lesson.teacherInitials} size={28} color={colors.green} /><Text style={styles.smallText}>{lesson.teacher} · {lesson.duration} min</Text></View></View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function ProgressScreen({ compact }) {
  return (
    <ScrollView contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
      <PageHeader title="My progress" subtitle="Every class moves you forward." />
      <View style={[styles.metricsGrid, compact && styles.metricsGridCompact]}>
        {[['24', 'Classes completed', 'checkmark-circle', '#4E9C82'], ['18h', 'Time learning', 'time', '#4C80C9'], ['92%', 'Attendance', 'calendar', '#D96655']].map(([value, label, icon, color]) => <View key={label} style={styles.metricCard}><Ionicons name={icon} size={25} color={color} /><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>)}
      </View>
      <Text style={styles.sectionTitle}>Achievements</Text>
      <View style={[styles.achievementGrid, compact && styles.metricsGridCompact]}>
        {achievements.map((item) => <View key={item.id} style={styles.achievementCard}><View style={[styles.achievementIcon, { backgroundColor: `${item.color}22` }]}><Ionicons name={item.icon} size={28} color={item.color} /></View><Text style={styles.achievementLabel}>{item.label}</Text></View>)}
      </View>
    </ScrollView>
  );
}

function AppModal({ visible, onClose, children }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <Pressable accessibilityLabel="Close dialog" style={styles.modalDismissLayer} onPress={onClose} />
        <View accessibilityViewIsModal style={styles.modalPanel}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

function SettingsScreen({ theme, onThemeChange }) {
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);
  const version = appConfig.expo.version;

  return (
    <>
      <ScrollView contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
        <PageHeader title="Settings" subtitle="Manage your app settings." />
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <SettingsRow icon="notifications-outline" title="Notifications" toggle theme={theme} />
          <SettingsRow icon="color-palette-outline" title="Theme" value={theme.label} onPress={() => setThemeModalVisible(true)} theme={theme} />
          <SettingsRow icon="information-circle-outline" title="About" value={`Version ${version}`} onPress={() => setAboutModalVisible(true)} theme={theme} />
        </View>
      </ScrollView>

      <AppModal visible={themeModalVisible} onClose={() => setThemeModalVisible(false)}>
        <View style={styles.modalHeader}>
          <View><Text style={styles.modalTitle}>Choose theme</Text><Text style={styles.modalSubtitle}>Select an app color theme.</Text></View>
          <Pressable accessibilityLabel="Close theme selection" onPress={() => setThemeModalVisible(false)} style={styles.modalCloseButton}><Ionicons name="close" size={21} color={colors.ink} /></Pressable>
        </View>
        <View style={styles.themeOptions}>
          {Object.values(themes).map((option) => {
            const selected = theme.key === option.key;
            return (
              <Pressable key={option.key} onPress={() => { onThemeChange(option.key); setThemeModalVisible(false); }} style={[styles.themeOption, selected && { borderColor: option.accentDark, backgroundColor: option.paper }]}>
                <View style={styles.themeSwatches}><View style={[styles.themeSwatchLarge, { backgroundColor: option.paper }]} /><View style={[styles.themeSwatchSmall, { backgroundColor: option.accent }]} /></View>
                <Text style={styles.themeOptionLabel}>{option.label}</Text>
                <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? option.accentDark : colors.muted} />
              </Pressable>
            );
          })}
        </View>
      </AppModal>

      <AppModal visible={aboutModalVisible} onClose={() => setAboutModalVisible(false)}>
        <View style={styles.aboutIcon}><Ionicons name="sparkles" size={28} color={theme.accentDark} /></View>
        <Text style={[styles.aboutName, { color: theme.accentDark }]}>{appConfig.expo.name}</Text>
        <Text style={styles.aboutVersion}>Version {version}</Text>
        <Text style={styles.aboutDescription}>OpenClass helps students manage lessons, schedules, and learning progress.</Text>
        <View style={styles.aboutDivider} />
        <View style={styles.aboutDetailRow}><Text style={styles.aboutDetailLabel}>Expo SDK</Text><Text style={styles.aboutDetailValue}>54</Text></View>
        <View style={styles.aboutDetailRow}><Text style={styles.aboutDetailLabel}>Platform</Text><Text style={styles.aboutDetailValue}>{Platform.OS}</Text></View>
        <Pressable onPress={() => setAboutModalVisible(false)} style={[styles.modalDoneButton, { backgroundColor: theme.accentDark }]}><Text style={styles.modalDoneText}>Done</Text></Pressable>
      </AppModal>
    </>
  );
}

function ProfileScreen() {
  return (
    <ScrollView contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
      <PageHeader title="Profile" subtitle="Your classroom preferences and account." />
      <View style={styles.profileCard}>
        <Avatar initials={student.initials} size={76} />
        <View style={styles.flexOne}><Text style={styles.profileCardName}>{student.fullName}</Text><Text style={styles.pageSubtitle}>{student.level}</Text></View>
        <IconButton name="create-outline" label="Edit profile" onPress={() => Alert.alert('Profile', 'Profile editing will be connected to the student API.')} />
      </View>
      <View style={styles.card}>
        <SettingsRow icon="language-outline" title="Language" value="English" />
        <SettingsRow icon="notifications-outline" title="Class reminders" toggle />
        <SettingsRow icon="hardware-chip-outline" title="Device check" value="Run check" onPress={() => Alert.alert('Device check', 'Camera, microphone, speaker and network are ready.')} />
        <SettingsRow icon="help-circle-outline" title="Help centre" value="Open" last />
      </View>
      <Pressable onPress={() => Alert.alert('Sign out', 'Authentication will be connected to the mobile OAuth flow.')} style={styles.signOutButton}><Ionicons name="log-out-outline" size={20} color={colors.coral} /><Text style={styles.signOutText}>Sign out</Text></Pressable>
    </ScrollView>
  );
}

function SettingsRow({ icon, title, value, toggle, onPress, last, theme = themes.light }) {
  const [enabled, setEnabled] = useState(true);
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} style={[styles.settingsRow, !last && styles.listDivider]}>
      <View style={[styles.settingsIcon, { backgroundColor: theme.tint }]}><Ionicons name={icon} size={20} color={theme.accentDark} /></View>
      <Text style={[styles.listTitle, styles.flexOne]}>{title}</Text>
      <View style={styles.settingsAccessory}>
        {toggle ? <Switch value={enabled} onValueChange={setEnabled} trackColor={{ false: '#C8D0CB', true: theme.tint }} thumbColor={enabled ? theme.accentDark : colors.white} /> : <><Text style={styles.settingsValue}>{value}</Text><Ionicons name="chevron-forward" size={18} color={colors.muted} /></>}
      </View>
    </Pressable>
  );
}

function LessonScreen({ lesson, onBack }) {
  const [camera, setCamera] = useState(true);
  const [microphone, setMicrophone] = useState(true);
  return (
    <ScrollView contentContainerStyle={styles.lessonPage} showsVerticalScrollIndicator={false}>
      <Pressable onPress={onBack} style={styles.backButton}><Ionicons name="arrow-back" size={20} color={colors.ink} /><Text style={styles.backText}>Back</Text></Pressable>
      <View style={styles.lessonReadyCard}>
        <View style={[styles.lessonReadyAccent, { backgroundColor: lesson.accent }]}><Ionicons name="sparkles" size={40} color={colors.greenDark} /></View>
        <Text style={styles.readyEyebrow}>{lesson.course} · {lesson.unit}</Text>
        <Text style={styles.readyTitle}>{lesson.title}</Text>
        <Text style={styles.readyTime}>{lesson.dateLabel}, {lesson.time} · {lesson.duration} minutes</Text>
        <View style={styles.readyTeacher}><Avatar initials={lesson.teacherInitials} size={46} color="#D95E55" /><View><Text style={styles.smallText}>Your teacher</Text><Text style={styles.listTitle}>{lesson.teacher}</Text></View></View>
        <View style={styles.devicePanel}>
          <Text style={styles.deviceTitle}>Ready to join?</Text>
          <View style={styles.deviceControls}>
            <Pressable onPress={() => setCamera(!camera)} style={[styles.deviceButton, !camera && styles.deviceButtonOff]}><Ionicons name={camera ? 'videocam' : 'videocam-off'} size={22} color={camera ? colors.greenDark : colors.coral} /><Text style={styles.deviceButtonText}>Camera</Text></Pressable>
            <Pressable onPress={() => setMicrophone(!microphone)} style={[styles.deviceButton, !microphone && styles.deviceButtonOff]}><Ionicons name={microphone ? 'mic' : 'mic-off'} size={22} color={microphone ? colors.greenDark : colors.coral} /><Text style={styles.deviceButtonText}>Microphone</Text></Pressable>
          </View>
        </View>
        <PrimaryButton disabled={lesson.status === 'completed'} icon="enter-outline" onPress={() => Alert.alert('Classroom connection', 'The native Agora classroom will connect here after the mobile join API is configured.')}>{lesson.status === 'completed' ? 'Class completed' : 'Join classroom'}</PrimaryButton>
        {lesson.status !== 'completed' ? <Text style={styles.joinHint}>The room opens 10 minutes before class.</Text> : null}
      </View>
    </ScrollView>
  );
}

function AppShell() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const compact = width < 680 && height >= width;
  const [active, setActive] = useState('home');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [themeKey, setThemeKey] = useState('light');
  const theme = themes[themeKey];
  const screen = useMemo(() => {
    if (selectedLesson) return <LessonScreen lesson={selectedLesson} onBack={() => setSelectedLesson(null)} />;
    if (active === 'schedule') return <ScheduleScreen onOpen={setSelectedLesson} />;
    if (active === 'progress') return <ProgressScreen compact={compact} />;
    if (active === 'profile') return <ProfileScreen />;
    if (active === 'settings') return <SettingsScreen theme={theme} onThemeChange={setThemeKey} />;
    return <HomeScreen onOpen={setSelectedLesson} compact={compact} />;
  }, [active, compact, selectedLesson, theme]);

  const changeTab = (key) => {
    setSelectedLesson(null);
    setActive(key);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.paper }]} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" hidden={true} />
      <View style={styles.appFrame}>
        {wide ? <SideNavigation active={active} onChange={changeTab} theme={theme} /> : null}
        <View style={[styles.main, { backgroundColor: theme.paper }]}>{screen}</View>
      </View>
      {!wide ? <BottomNavigation active={active} onChange={changeTab} theme={theme} /> : null}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><AppShell /></SafeAreaProvider>;
}

const font = Platform.select({ ios: 'Avenir Next', android: 'sans-serif', web: 'Trebuchet MS' });

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  appFrame: { flex: 1, flexDirection: 'row' },
  main: { flex: 1, backgroundColor: colors.paper },
  flexOne: { flex: 1 },
  flexTwo: { flex: 2 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.99 }] },
  sidebar: { width: 230, paddingHorizontal: 22, paddingTop: 30, paddingBottom: 24, backgroundColor: colors.white, borderRightWidth: 1, borderRightColor: colors.line },
  brandMark: { width: 42, height: 42, borderRadius: 13, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontFamily: font, fontSize: 21, fontWeight: '800', color: colors.ink, marginTop: 10 },
  sideNavItems: { gap: 8, marginTop: 12 },
  sideNavItem: { height: 40, borderRadius: 8, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 13 },
  sideNavItemActive: { backgroundColor: '#DDEFE7' },
  sideNavText: { fontFamily: font, color: colors.muted, fontSize: 15, fontWeight: '600' },
  sideNavTextActive: { color: colors.greenDark, fontWeight: '800' },
  sidebarProfile: { marginTop: 'auto', paddingTop: 20, borderTopWidth: 1, borderTopColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 10 },
  profileName: { fontFamily: font, fontSize: 14, color: colors.ink, fontWeight: '700' },
  profileRole: { fontFamily: font, fontSize: 12, color: colors.muted, marginTop: 2 },
  bottomNav: { height: 72, paddingBottom: 6, flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line },
  bottomNavItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottomIconWrap: { height: 28, minWidth: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  bottomIconWrapActive: { backgroundColor: '#DDEFE7' },
  bottomNavText: { fontFamily: font, fontSize: 10, color: colors.muted, marginTop: 2, fontWeight: '600' },
  pageContent: { width: '100%', maxWidth: 1180, alignSelf: 'center', padding: 28, paddingBottom: 50 },
  pageHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 26 },
  pageTitle: { fontFamily: font, fontSize: 30, lineHeight: 38, color: colors.ink, fontWeight: '800' },
  pageSubtitle: { fontFamily: font, fontSize: 14, color: colors.muted, marginTop: 3 },
  iconButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  notificationDot: { position: 'absolute', right: 9, top: 8, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.coral, borderWidth: 1, borderColor: colors.white },
  heroLesson: { minHeight: 330, borderRadius: 8, overflow: 'hidden', flexDirection: 'row' },
  heroLessonCompact: { minHeight: 450 },
  heroCopy: { flex: 1.12, padding: 34, zIndex: 2 },
  pill: { alignSelf: 'flex-start', borderWidth: 1, borderColor: '#AA7922', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 15 },
  pillText: { fontFamily: font, color: '#76510E', fontSize: 10, fontWeight: '800' },
  heroCourse: { fontFamily: font, color: colors.ink, fontSize: 14, fontWeight: '700' },
  heroTitle: { fontFamily: font, color: colors.ink, fontSize: 34, lineHeight: 41, fontWeight: '800', marginTop: 5, maxWidth: 470 },
  lessonMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 17 },
  metaItem: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  metaText: { fontFamily: font, fontSize: 13, color: colors.ink, fontWeight: '600' },
  teacherRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 },
  teacherText: { fontFamily: font, color: colors.ink, fontWeight: '700' },
  heroButtonWrap: { alignSelf: 'flex-start', marginTop: 21 },
  primaryButton: { minHeight: 48, borderRadius: 8, backgroundColor: colors.greenDark, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  primaryButtonText: { fontFamily: font, color: colors.white, fontWeight: '800', fontSize: 15 },
  secondaryButton: { backgroundColor: '#DDEFE7' },
  secondaryButtonText: { color: colors.greenDark },
  disabledButton: { backgroundColor: '#AEB7B2' },
  heroArt: { flex: 0.88, minWidth: 280, position: 'relative', justifyContent: 'flex-end' },
  artSun: { position: 'absolute', width: 100, height: 100, borderRadius: 115, backgroundColor: '#FFF2B6', top: 100, right: 100 },
  heroImage: { position: 'absolute', alignItems: 'center', borderWidth: 1, borderColor: colors.paper, width: '58%', top: 30, right: 30, bottom: 30, borderRadius: 8 },
  sectionRow: { flexDirection: 'row', gap: 22, marginTop: 28, alignItems: 'flex-start' },
  sectionRowCompact: { flexDirection: 'column' },
  sectionColumn: { minWidth: 0, width: '100%' },
  sectionHeadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: font, color: colors.ink, fontSize: 20, fontWeight: '800', marginBottom: 14 },
  textLink: { fontFamily: font, color: colors.green, fontWeight: '700', fontSize: 13, marginBottom: 14 },
  card: { backgroundColor: colors.white, borderRadius: 8, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  lessonListItem: { minHeight: 101, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 14 },
  listDivider: { borderTopWidth: 1, borderTopColor: colors.line },
  dateTile: { width: 66, height: 58, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  dateTileDay: { fontFamily: font, color: colors.ink, fontSize: 11, fontWeight: '800' },
  dateTileTime: { fontFamily: font, color: colors.ink, fontSize: 15, fontWeight: '800', marginTop: 2 },
  listTitle: { fontFamily: font, color: colors.ink, fontSize: 15, fontWeight: '800' },
  listSubtitle: { fontFamily: font, color: colors.muted, fontSize: 12, marginTop: 5 },
  weekCard: { alignItems: 'center', padding: 20 },
  streakIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF0DF', alignItems: 'center', justifyContent: 'center' },
  streakValue: { fontFamily: font, color: colors.ink, fontSize: 34, fontWeight: '800', marginTop: 6 },
  streakLabel: { fontFamily: font, color: colors.muted, fontSize: 13 },
  weekDays: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  dayDot: { width: 27, height: 27, borderRadius: 14, backgroundColor: '#EFF1ED', alignItems: 'center', justifyContent: 'center' },
  dayDotActive: { backgroundColor: colors.green },
  dayText: { fontFamily: font, color: colors.muted, fontSize: 10, fontWeight: '700' },
  dayTextActive: { color: colors.white },
  segmentedControl: { alignSelf: 'flex-start', flexDirection: 'row', backgroundColor: '#E9ECE7', padding: 4, borderRadius: 8, marginBottom: 22 },
  segment: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 6 },
  segmentActive: { backgroundColor: colors.white },
  segmentText: { fontFamily: font, color: colors.muted, fontWeight: '700', fontSize: 13 },
  segmentTextActive: { color: colors.ink },
  scheduleList: { gap: 12 },
  scheduleCard: { minHeight: 112, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 8, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingRight: 18, gap: 18 },
  scheduleAccent: { width: 8, alignSelf: 'stretch' },
  scheduleDate: { width: 73 },
  scheduleDay: { fontFamily: font, color: colors.ink, fontWeight: '800', fontSize: 14 },
  scheduleTime: { fontFamily: font, color: colors.muted, fontWeight: '600', fontSize: 13, marginTop: 4 },
  statusRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  completedPill: { backgroundColor: '#DDEFE7', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  completedText: { fontFamily: font, color: colors.greenDark, fontSize: 10, fontWeight: '800' },
  teacherInline: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 9 },
  smallText: { fontFamily: font, color: colors.muted, fontSize: 12 },
  metricsGrid: { flexDirection: 'row', gap: 14, marginBottom: 34 },
  metricsGridCompact: { flexDirection: 'column' },
  metricCard: { flex: 1, minHeight: 145, borderRadius: 8, padding: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  metricValue: { fontFamily: font, color: colors.ink, fontSize: 28, fontWeight: '800', marginTop: 15 },
  metricLabel: { fontFamily: font, color: colors.muted, fontSize: 12, marginTop: 3 },
  achievementGrid: { flexDirection: 'row', gap: 14 },
  achievementCard: { flex: 1, minHeight: 130, borderRadius: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, padding: 18, alignItems: 'center', justifyContent: 'center' },
  achievementIcon: { width: 55, height: 55, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  achievementLabel: { fontFamily: font, color: colors.ink, fontSize: 13, fontWeight: '800', marginTop: 10, textAlign: 'center' },
  profileCard: { backgroundColor: colors.white, borderRadius: 8, borderWidth: 1, borderColor: colors.line, padding: 22, marginBottom: 18, flexDirection: 'row', alignItems: 'center', gap: 16 },
  profileCardName: { fontFamily: font, color: colors.ink, fontSize: 23, fontWeight: '800' },
  settingsRow: { minHeight: 70, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingsIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E8F2ED', alignItems: 'center', justifyContent: 'center' },
  settingsAccessory: { minWidth: 92, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  settingsValue: { fontFamily: font, color: colors.muted, fontSize: 13 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(23, 38, 31, 0.38)', padding: 20, alignItems: 'center', justifyContent: 'center' },
  modalDismissLayer: { ...StyleSheet.absoluteFillObject },
  modalPanel: { width: '100%', maxWidth: 430, borderRadius: 8, backgroundColor: colors.white, padding: 24, shadowColor: '#000000', shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  modalHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 },
  modalTitle: { fontFamily: font, color: colors.ink, fontSize: 21, fontWeight: '800' },
  modalSubtitle: { fontFamily: font, color: colors.muted, fontSize: 13, marginTop: 4 },
  modalCloseButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
  themeOptions: { gap: 10, marginTop: 22 },
  themeOption: { minHeight: 68, borderWidth: 2, borderColor: colors.line, borderRadius: 8, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  themeSwatches: { width: 46, height: 38, position: 'relative' },
  themeSwatchLarge: { width: 38, height: 38, borderRadius: 7, borderWidth: 1, borderColor: colors.line },
  themeSwatchSmall: { position: 'absolute', width: 18, height: 18, borderRadius: 9, right: 0, bottom: -1, borderWidth: 2, borderColor: colors.white },
  themeOptionLabel: { flex: 1, fontFamily: font, color: colors.ink, fontSize: 15, fontWeight: '800' },
  aboutIcon: { width: 58, height: 58, borderRadius: 18, alignSelf: 'center', backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' },
  aboutName: { fontFamily: font, fontSize: 23, fontWeight: '800', textAlign: 'center', marginTop: 14 },
  aboutVersion: { fontFamily: font, color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 3 },
  aboutDescription: { fontFamily: font, color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 18 },
  aboutDivider: { height: 1, backgroundColor: colors.line, marginVertical: 18 },
  aboutDetailRow: { minHeight: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  aboutDetailLabel: { fontFamily: font, color: colors.muted, fontSize: 13 },
  aboutDetailValue: { fontFamily: font, color: colors.ink, fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
  modalDoneButton: { minHeight: 46, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  modalDoneText: { fontFamily: font, color: colors.white, fontSize: 14, fontWeight: '800' },
  signOutButton: { marginTop: 18, minHeight: 50, borderWidth: 1, borderColor: '#F2C4BD', borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  signOutText: { fontFamily: font, color: colors.coral, fontWeight: '800' },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: font, color: colors.white, fontWeight: '800' },
  lessonPage: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 28, paddingBottom: 50 },
  backButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 42, marginBottom: 12 },
  backText: { fontFamily: font, color: colors.ink, fontWeight: '700' },
  lessonReadyCard: { backgroundColor: colors.white, borderRadius: 8, borderWidth: 1, borderColor: colors.line, padding: 28, alignItems: 'center' },
  lessonReadyAccent: { width: 78, height: 78, borderRadius: 39, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  readyEyebrow: { fontFamily: font, color: colors.green, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  readyTitle: { fontFamily: font, color: colors.ink, fontSize: 30, lineHeight: 38, fontWeight: '800', textAlign: 'center', marginTop: 7 },
  readyTime: { fontFamily: font, color: colors.muted, fontSize: 14, marginTop: 8, textAlign: 'center' },
  readyTeacher: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 20 },
  devicePanel: { width: '100%', backgroundColor: colors.paper, borderRadius: 8, padding: 18, marginVertical: 24 },
  deviceTitle: { fontFamily: font, color: colors.ink, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  deviceControls: { flexDirection: 'row', gap: 12, marginTop: 14 },
  deviceButton: { flex: 1, minHeight: 62, borderRadius: 8, backgroundColor: '#DDEFE7', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  deviceButtonOff: { backgroundColor: '#FCE7E3' },
  deviceButtonText: { fontFamily: font, color: colors.ink, fontSize: 12, fontWeight: '700' },
  joinHint: { fontFamily: font, color: colors.muted, fontSize: 11, marginTop: 10, textAlign: 'center' },
});
