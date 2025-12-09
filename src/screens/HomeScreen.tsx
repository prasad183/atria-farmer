import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  LayoutAnimation,
  UIManager,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Fonts, TextColors, scaleFont } from '../theme/typography';
import {
  fetchAttendance,
  submitCheckIn,
  submitCheckOut,
  type AttendanceRecord as ApiAttendanceRecord,
} from '../api/attendance';

const COLORS = {
  bgTop: '#DFF5E3',
  bgBottom: '#E9F8ED',
  green: '#2e7d32',
  greenDark: '#1b5e20',
  greenSoft: '#DFF5E3',
  grayText: '#616161',
  card: '#ffffff',
  border: '#e5e7eb',
  orange: '#ffb74d',
  yellow: '#ffd54f',
  blue: '#90caf9',
  blueDeep: '#2196f3',
  blueDark: '#0d47a1',
};

const FONT_REGULAR = Platform.select({ android: 'Roboto', ios: 'System', default: 'System' });
const FONT_MEDIUM = Platform.select({ android: 'Roboto-Medium', ios: 'System', default: 'System' });
const FONT_BOLD = Platform.select({ android: 'Roboto-Bold', ios: 'System', default: 'System' });

type Role = 'farmer' | 'leader';

function getWeekStrip(): { label: string; dateObj: Date }[] {
  const now = new Date();
  const day = now.getDay();
  // Friday-of-current-week: back to Friday
  const diffFromFriday = ((day + 2) % 7); // e.g. Tue(2): 4
  const friday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffFromFriday);
  const days = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'];
  return days.map((label, i) => {
    const dateObj = new Date(friday);
    dateObj.setDate(friday.getDate() + i);
    return { label, dateObj };
  });
}

function formatCenterDate(date: Date, translate: (key: string) => string): string {
  const months = [
    'JANUARY',
    'FEBRUARY',
    'MARCH',
    'APRIL',
    'MAY',
    'JUNE',
    'JULY',
    'AUGUST',
    'SEPTEMBER',
    'OCTOBER',
    'NOVEMBER',
    'DECEMBER',
  ];
  const yy = String(date.getFullYear()).slice(-2);
  const monthKey = `month.${months[date.getMonth()]}`;
  return `${date.getDate()} ${translate(monthKey).toUpperCase()} ${yy}`;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function HomeScreen() {
  const { t, availableLanguages, setLanguage } = useLanguage();
  const { user } = useAuth();
  const week = useMemo(() => getWeekStrip(), []);
  const [selectedDate, setSelectedDate] = useState(week[4].dateObj);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const now = new Date();
  const navigation = useNavigation<any>();
  const [attendance, setAttendance] = useState<ApiAttendanceRecord | null>(null);
  const [userName, setUserName] = useState(user?.name ?? '');
  const [attendanceError, setAttendanceError] = useState<string | null>(null);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const loadAttendance = useCallback(
    async (dateObj: Date): Promise<ApiAttendanceRecord | null> => {
      if (!user?.token) {
        setAttendance(null);
        return null;
      }
      setLoadingAttendance(true);
      setAttendanceError(null);
      try {
        const record = await fetchAttendance(dateObj.toISOString());
        setAttendance(record);
        return record;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load attendance.';
        setAttendanceError(message);
        return null;
      } finally {
        setLoadingAttendance(false);
      }
    },
    [user?.token]
  );

  useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  useEffect(() => {
    if (user?.name) {
      setUserName(user.name);
    }
  }, [user?.name]);

  useEffect(() => {
    if (user?.token) {
      loadAttendance(selectedDate);
    } else {
      setAttendance(null);
    }
  }, [user?.token, selectedDate, loadAttendance]);

  const handleSelectDate = (dateObj: Date) => {
    setSelectedDate(dateObj);
    loadAttendance(dateObj);
  };

  const requireLogin = () => {
    if (!user?.token) {
      setAttendanceError('Please log in to manage attendance.');
      return false;
    }
    return true;
  };

  const handleCheckIn = async () => {
    if (!requireLogin()) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActionLoading(true);
    setAttendanceError(null);
    try {
      const record = await submitCheckIn();
      if (record) {
        // Reload attendance for today to get the latest data
        const today = new Date();
        setSelectedDate(today);
        await loadAttendance(today);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to check in.';
      setAttendanceError(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!requireLogin()) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActionLoading(true);
    setAttendanceError(null);
    
    const today = new Date();
    
    try {
      // Always reload today's attendance first to ensure we have latest state
      const currentAttendance = await loadAttendance(today);
      
      // Check if checked in using the reloaded attendance
      if (!currentAttendance?.checkInAt) {
        setAttendanceError('Please check in before checking out.');
        return;
      }
      
      const record = await submitCheckOut();
      if (record) {
        // Reload attendance for today to get the latest data
        setSelectedDate(today);
        await loadAttendance(today);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to check out.';
      setAttendanceError(message);
    } finally {
      setActionLoading(false);
    }
  };

  const checkInAt = attendance?.checkInAt ? new Date(attendance.checkInAt) : null;
  const checkOutAt = attendance?.checkOutAt ? new Date(attendance.checkOutAt) : null;
  const hasCheckedIn = Boolean(checkInAt);
  const hasCheckedOut = Boolean(checkOutAt);
  const isCheckedIn = hasCheckedIn && !hasCheckedOut;
  const summaryDate = attendance?.date ? new Date(attendance.date) : selectedDate;
  const summaryStatus = isCheckedIn
    ? t('home.statusCheckedIn')
    : hasCheckedOut
    ? t('home.statusCheckedOut')
    : t('home.statusPending');
  const greeting = userName ? `👋 Hi ${userName.split(' ')[0]}` : t('home.greeting');
  const summaryTitleText = userName ? `${t('home.summaryTitle')} · ${userName}` : t('home.summaryTitle');

  return (
    <LinearGradient
      colors={[COLORS.bgTop, COLORS.bgBottom]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradient}
    >
      <View style={styles.screen}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.headerIcon} onPress={() => navigation.navigate('Profile')}>
            <MaterialIcons name="person" size={20} color={COLORS.greenDark} />
          </Pressable>
          <Text style={styles.headerTitle}>{greeting}</Text>
          <Pressable style={styles.headerIcon} onPress={() => setShowLanguageModal(true)}>
            <MaterialIcons name="translate" size={20} color={COLORS.greenDark} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Week strip */}
          <View style={styles.weekStrip}>
            {week.map((d, i) => {
              const active = selectedDate.toDateString() === d.dateObj.toDateString();
              return (
                <Pressable key={`${d.label}-${i}`} style={styles.weekItem} onPress={() => handleSelectDate(d.dateObj)}>
                  <Text style={[styles.weekLabel, active && { color: COLORS.green }]}>{t(`week.${d.label}`)}</Text>
                  <View style={[styles.dateCircle, active && { backgroundColor: COLORS.green }] }>
                    <Text style={[styles.dateNum, active && { color: '#fff' }]}>{d.dateObj.getDate()}</Text>
                  </View>
                </Pressable>
              );
            })}
            <Pressable style={styles.calendarBtn} onPress={() => setShowDatePicker(true)}>
              <MaterialIcons name="calendar-today" size={18} color={COLORS.greenDark} />
            </Pressable>
          </View>

          {loadingAttendance ? <Text style={styles.attendanceLoading}>Loading attendance…</Text> : null}
          {attendanceError ? <Text style={styles.attendanceError}>{attendanceError}</Text> : null}

          {/* Center date pill */}
          <View style={styles.centerDateWrap}>
            <Text style={styles.centerDateText}>{formatCenterDate(selectedDate, t)}</Text>
          </View>

          {/* Attendance Card */}
          <View style={styles.card}>
            {/* Check-In row */}
            <View style={styles.rowBetween}>
              <View style={styles.rowLeft}>
                <MaterialIcons name="check-circle-outline" size={18} color={COLORS.green} />
                <View style={{ marginLeft: 8 }}>
                  <Text style={styles.rowTitle}>{t('home.checkIn')}</Text>
                  <Text style={styles.rowSub}>{`${t('home.scheduled')}: 12:00 PM`}</Text>
                </View>
              </View>
              <Text style={styles.pendingText}>
                {loadingAttendance
                  ? 'Loading…'
                  : checkInAt
                  ? `${t('home.checkedInAt')} ${formatTime(checkInAt)}`
                  : t('home.notCheckedIn')}
              </Text>
            </View>

            {/* Swipe button */}
            <Pressable
              style={[styles.swipeBtn, actionLoading && styles.swipeBtnDisabled]}
              onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
              disabled={actionLoading}
            >
              <LinearGradient
                colors={[COLORS.green, '#1e8f3b']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.swipeGradient]}
              >
                <Text style={styles.swipeText}>
                  {actionLoading
                    ? 'Processing…'
                    : isCheckedIn
                    ? t('home.swipeToCheckOut')
                    : t('home.swipeToCheckIn')}
                </Text>
                <View style={styles.chevronRow}>
                  <MaterialIcons name="chevron-right" size={22} color="#fff" />
                  <MaterialIcons name="chevron-right" size={22} color="#fff" />
                </View>
              </LinearGradient>
            </Pressable>

            <View style={styles.divider} />

            <View style={styles.rowBetween}>
              <View style={styles.rowLeft}>
                <MaterialIcons name="logout" size={18} color="#e53935" />
                <View style={{ marginLeft: 8 }}>
                  <Text style={[styles.rowTitle, { color: COLORS.grayText }]}>{t('home.checkOut')}</Text>
                  <Text style={styles.rowSub}>{`${t('home.scheduled')}: 03:00 PM`}</Text>
                </View>
              </View>
              <Text style={styles.pendingMuted}>
                {loadingAttendance
                  ? 'Loading…'
                  : checkOutAt
                  ? `${t('home.checkedOutAt')} ${formatTime(checkOutAt)}`
                  : t('home.notCheckedOut')}
              </Text>
            </View>
          </View>

          <View style={[styles.card, styles.summaryCard]}>
            <Text style={styles.summaryTitle}>{summaryTitleText}</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('home.summaryCheckIn')}</Text>
              <Text style={styles.summaryValue}>{checkInAt ? `${formatTime(checkInAt)}` : '--'}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('home.summaryCheckOut')}</Text>
              <Text style={styles.summaryValue}>{checkOutAt ? `${formatTime(checkOutAt)}` : '--'}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('home.summaryDate')}</Text>
              <Text style={styles.summaryValue}>
                {summaryDate ? summaryDate.toLocaleDateString() : new Date().toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('home.summaryStatus')}</Text>
              <Text style={styles.summaryValue}>{summaryStatus}</Text>
            </View>
          </View>

          {/* Weather Card */}
          <LinearGradient colors={[COLORS.orange, COLORS.yellow]} start={{x:0,y:0}} end={{x:1,y:1}} style={[styles.card, styles.weatherCard]}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <Text style={[styles.weatherIcon, { marginTop: -6 }]}>🌞</Text>
              <View style={{ marginLeft: 18 }}>
                <Text style={styles.tempText}>28°C</Text>
                <Text style={styles.sunnyText}>Sunny</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.timeText}>{now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</Text>
              <Text style={styles.locationText}>Tuesday</Text>
              <Text style={styles.locationText}>Hyderabad</Text>
            </View>
          </LinearGradient>

          {/* Weather Tips */}
          <LinearGradient colors={[COLORS.blueDeep, COLORS.blue]} start={{x:0,y:0}} end={{x:1,y:1}} style={[styles.card, styles.tipsCard]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <MaterialIcons name="tips-and-updates" size={26} color="#fff" />
              <Text style={styles.tipsTitle}>{t('home.weatherTipsTitle')}</Text>
            </View>
            <Tip text={t('home.tip1')} />
            <Tip text={t('home.tip2')} />
          </LinearGradient>
        </ScrollView>

        {/* Attendance Modal */}
        {/* Removed confirmation modal: direct check-in/out */}
        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={(event, date) => {
              setShowDatePicker(false);
              if (date) handleSelectDate(date);
            }}
          />
        )}
        {showLanguageModal && (
          <Modal visible transparent animationType="fade" onRequestClose={() => setShowLanguageModal(false)}>
            <View style={styles.languageBackdrop}>
              <View style={styles.languageCard}>
                <Text style={styles.languageTitle}>{t('common.language')}</Text>
                {availableLanguages.map((lang) => (
                  <Pressable
                    key={lang.code}
                    style={styles.languageOption}
                    onPress={() => {
                      setLanguage(lang.code);
                      setShowLanguageModal(false);
                    }}
                  >
                    <Text style={styles.languageOptionText}>{lang.label}</Text>
                  </Pressable>
                ))}
                <Pressable style={styles.languageCancel} onPress={() => setShowLanguageModal(false)}>
                  <Text style={styles.languageCancelText}>{t('common.cancel')}</Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        )}
      </View>
    </LinearGradient>
  );
}

function Tip({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', marginTop: 8 }}>
      <MaterialIcons name="fiber-manual-record" size={8} color="#fff" style={{ marginTop: 6, marginRight: 8 }} />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingTop: 44,
  },
  header: {
    backgroundColor: '#e6f4ea',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f3fff6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: TextColors.accent,
    fontWeight: '700',
    fontSize: scaleFont(18),
    fontFamily: Fonts.primaryBold,
    letterSpacing: 0.3,
  },
  scroll: {
    padding: 12,
  },
  weekStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3faf4',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginBottom: 8,
  },
  weekItem: {
    alignItems: 'center',
    marginHorizontal: 6,
  },
  weekLabel: {
    fontSize: scaleFont(12),
    color: TextColors.secondary,
    marginBottom: 4,
    fontFamily: Fonts.primaryMedium,
  },
  dateCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNum: {
    fontWeight: '700',
    color: TextColors.primary,
    fontFamily: Fonts.primaryBold,
  },
  calendarBtn: {
    marginLeft: 'auto',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e8f2ea',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerDateWrap: {
    alignSelf: 'center',
    backgroundColor: COLORS.green,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginVertical: 8,
  },
  centerDateText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: scaleFont(13),
    letterSpacing: 0.4,
    fontFamily: Fonts.primaryBold,
  },
  khetMitraBtn: {
    alignSelf: 'center',
    backgroundColor: COLORS.green,
    paddingVertical: 14,
    paddingHorizontal: 34,
    borderRadius: 22,
    marginTop: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 2,
  },
  khetMitraBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f2f4f5',
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowTitle: {
    fontWeight: '700',
    color: TextColors.accent,
    fontSize: scaleFont(13),
    fontFamily: Fonts.primarySemiBold,
    letterSpacing: 0.3,
  },
  rowSub: {
    fontSize: scaleFont(12),
    color: TextColors.secondary,
    fontFamily: Fonts.primary,
    lineHeight: scaleFont(18),
  },
  pendingText: {
    color: TextColors.secondary,
    fontSize: scaleFont(12),
    maxWidth: '55%',
    textAlign: 'right',
    fontFamily: Fonts.primaryMedium,
    lineHeight: scaleFont(18),
  },
  pendingMuted: {
    color: TextColors.secondary,
    fontSize: scaleFont(12),
    fontFamily: Fonts.primaryMedium,
  },
  attendanceLoading: {
    marginTop: 8,
    color: TextColors.secondary,
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(12),
  },
  attendanceError: {
    color: '#d32f2f',
    marginTop: 8,
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(12),
  },
  swipeBtn: {
    marginTop: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  swipeBtnDisabled: {
    opacity: 0.6,
  },
  swipeGradient: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  swipeGradientDisabled: {
    opacity: 0.6,
  },
  swipeText: {
    color: '#fff',
    fontWeight: '700',
    flex: 1,
    fontFamily: Fonts.primarySemiBold,
    fontSize: scaleFont(16),
    letterSpacing: 0.4,
  },
  chevronRow: {
    flexDirection: 'row',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 12,
  },
  weatherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 120,
    paddingVertical: 20,
    paddingHorizontal: 18,
  },
  tempText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: scaleFont(28),
    fontFamily: Fonts.primaryBold,
  },
  sunnyText: {
    color: '#fff',
    marginTop: 4,
    fontSize: scaleFont(18),
    fontWeight: '600',
    fontFamily: Fonts.primaryMedium,
  },
  weatherIcon: {
    fontSize: 44,
  },
  timeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: scaleFont(16),
    fontFamily: Fonts.primaryBold,
  },
  locationText: {
    color: '#fff',
    textAlign: 'right',
    fontFamily: Fonts.primary,
    fontSize: scaleFont(13),
  },
  tipsCard: {
    paddingBottom: 28,
    minHeight: 120,
    paddingTop: 22,
    paddingHorizontal: 18,
  },
  tipsTitle: {
    color: '#fff',
    fontWeight: '700',
    marginLeft: 8,
    fontSize: scaleFont(18),
    fontFamily: Fonts.primaryBold,
    letterSpacing: 0.3,
  },
  tipText: {
    color: '#fff',
    flex: 1,
    lineHeight: scaleFont(22),
    fontSize: scaleFont(15),
    fontFamily: Fonts.primary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  modalIconWrap: {
    alignSelf: 'center',
    backgroundColor: '#e6f4ea',
    padding: 10,
    borderRadius: 24,
    marginBottom: 12,
  },
  modalTitle: {
    alignSelf: 'center',
    color: COLORS.green,
    fontWeight: '800',
    fontSize: 18,
  },
  modalSubtitle: {
    textAlign: 'center',
    color: COLORS.grayText,
    marginTop: 6,
    marginBottom: 16,
  },
  actionBtn: {
    marginTop: 10,
    backgroundColor: COLORS.green,
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 12,
  },
  actionBtnDisabled: {
    backgroundColor: '#d7e8dc',
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
  actionBtnTextDisabled: {
    color: '#6b7c70',
  },
  languageBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  languageCard: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  languageTitle: {
    fontSize: scaleFont(18),
    fontWeight: '700',
    color: TextColors.accent,
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: Fonts.primaryBold,
  },
  languageOption: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
  },
  languageOptionText: {
    fontSize: scaleFont(16),
    color: TextColors.accent,
    textAlign: 'center',
    fontFamily: Fonts.primaryMedium,
  },
  languageCancel: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#e6f4ea',
  },
  languageCancelText: {
    textAlign: 'center',
    fontWeight: '700',
    color: TextColors.accent,
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(14),
  },
  listeningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  checkOutCard: {
    marginTop: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  summaryCard: {
    marginTop: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  summaryTitle: {
    fontSize: scaleFont(18),
    fontWeight: '700',
    color: TextColors.accent,
    marginBottom: 10,
    fontFamily: Fonts.primaryBold,
    letterSpacing: 0.3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryLabel: {
    color: TextColors.secondary,
    fontWeight: '600',
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(13),
  },
  summaryValue: {
    color: TextColors.primary,
    fontWeight: '700',
    fontFamily: Fonts.primarySemiBold,
    fontSize: scaleFont(14),
  },
});


