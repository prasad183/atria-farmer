import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

const COLORS = {
  bgTop: '#DFF5E3',
  bgBottom: '#E9F8ED',
  green: '#2e7d32',
  greenSoft: '#e8f5e9',
  greenLight: '#e3f2e7',
  white: '#ffffff',
  blue: '#1e88e5',
  blueSoft: '#e3f2fd',
  red: '#e53935',
  redSoft: '#fdecea',
  gray: '#455A64',
  subtle: '#9e9e9e',
  cardBorder: '#e6efe7',
};

const FONT_REGULAR = Platform.select({ android: 'Roboto', ios: 'System', default: 'System' });
const FONT_MEDIUM = Platform.select({ android: 'Roboto-Medium', ios: 'System', default: 'System' });
const FONT_BOLD = Platform.select({ android: 'Roboto-Bold', ios: 'System', default: 'System' });

const CARD_RADIUS = 18;

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { t } = useLanguage();
  const { user, logout } = useAuth();

  const displayName = user?.name ?? 'Guest';
  const roleLabel =
    user?.role === 'podLeader' ? t('login.podLeader') : t('login.farmer');
  const phoneLabel = user?.phone ?? '—';
  const usernameLabel = user?.username ?? '—';

  return (
    <LinearGradient
      colors={[COLORS.bgTop, COLORS.bgBottom]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradient}
    >
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        {/* Header */}
        <View style={styles.headerWrap}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color={COLORS.white} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <View style={styles.titleIconCircle}>
              <MaterialIcons name="person" size={20} color={COLORS.white} />
            </View>
            <Text style={styles.headerTitle}>{t('profile.title')}</Text>
          </View>
        </View>

        {/* Top Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <MaterialIcons name="person" size={36} color={COLORS.green} />
          </View>
          <Text style={styles.nameText}>{displayName}</Text>
          <View style={styles.roleTag}>
            <Text style={styles.roleText}>{roleLabel}</Text>
          </View>
          <TouchableOpacity activeOpacity={0.85} style={styles.editBtn}>
            <MaterialIcons name="edit" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
            <Text style={styles.editBtnText}>{t('profile.edit')}</Text>
          </TouchableOpacity>
        </View>

        {/* Account Info inside box */}
        <View style={styles.infoCard}>
          <View style={styles.cardHeaderRow}>
            <MaterialIcons name="info" size={18} color={COLORS.green} style={{ marginRight: 8 }} />
            <Text style={styles.cardHeaderText}>{t('profile.accountInfo')}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialIcons name="alternate-email" size={20} color={COLORS.green} style={styles.infoIcon} />
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>{usernameLabel}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialIcons name="phone" size={20} color={COLORS.green} style={styles.infoIcon} />
            <Text style={styles.infoLabel}>{t('profile.emailLabel')}</Text>
            <Text style={styles.infoValue}>{phoneLabel}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialIcons name="calendar-today" size={20} color={COLORS.green} style={styles.infoIcon} />
            <Text style={styles.infoLabel}>{t('profile.ageLabel')}</Text>
            <Text style={styles.infoValue}>{t('profile.ageValue')}</Text>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="card-account-details" size={20} color={COLORS.green} style={styles.infoIcon} />
            <Text style={styles.infoLabel}>{t('profile.aadharLabel')}</Text>
            <Text style={styles.infoValue}>XXXX-XXXX-XXXX</Text>
          </View>
        </View>

        {/* Settings inside box */}
        <View style={styles.settingsCard}>
          <View style={styles.cardHeaderRow}>
            <MaterialIcons name="settings" size={18} color={COLORS.green} style={{ marginRight: 8 }} />
            <Text style={styles.cardHeaderText}>{t('profile.settings')}</Text>
          </View>
          <View style={styles.settingRow}>
            <View style={[styles.settingIconChip, { backgroundColor: COLORS.blueSoft }]}>
              <MaterialIcons name="lock" size={18} color={COLORS.blue} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingTitle, styles.settingTitleBlue]}>{t('profile.changePassword')}</Text>
              <Text style={styles.settingSub}>{t('profile.changePasswordSubtitle')}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={COLORS.subtle} />
          </View>
          <View style={styles.separator} />
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.8} onPress={logout}>
            <View style={[styles.settingIconChip, { backgroundColor: COLORS.redSoft }]}>
              <MaterialIcons name="logout" size={18} color={COLORS.red} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingTitle, styles.settingTitleRed]}>{t('profile.logout')}</Text>
              <Text style={styles.settingSub}>{t('profile.logoutSubtitle')}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={COLORS.subtle} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 54,
  },
  headerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  backBtn: {
    position: 'absolute',
    left: 0,
    top: -2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  titleIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerTitle: {
    color: COLORS.green,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
    fontFamily: FONT_BOLD,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: CARD_RADIUS,
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0efe4',
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameText: {
    marginTop: 10,
    color: COLORS.green,
    fontSize: 18,
    fontWeight: '800',
    fontFamily: FONT_BOLD,
  },
  roleTag: {
    marginTop: 8,
    backgroundColor: COLORS.greenLight,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  roleText: {
    color: COLORS.green,
    fontWeight: '700',
    fontFamily: FONT_MEDIUM,
  },
  editBtn: {
    marginTop: 12,
    backgroundColor: COLORS.blue,
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  editBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontFamily: FONT_MEDIUM,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardHeaderText: {
    color: COLORS.green,
    fontWeight: '800',
    fontFamily: FONT_BOLD,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: CARD_RADIUS,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0efe4',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoIcon: {
    marginRight: 10,
  },
  infoLabel: {
    color: COLORS.gray,
    fontWeight: '700',
    width: 80,
    fontFamily: FONT_MEDIUM,
  },
  infoValue: {
    color: COLORS.gray,
    fontWeight: '600',
    fontFamily: FONT_REGULAR,
  },
  settingsCard: {
    backgroundColor: COLORS.white,
    borderRadius: CARD_RADIUS,
    paddingVertical: 8,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0efe4',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingIcon: {
    marginRight: 12,
  },
  settingIconChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingTitle: {
    color: COLORS.gray,
    fontWeight: '800',
    fontFamily: FONT_BOLD,
  },
  settingSub: {
    color: COLORS.subtle,
    fontSize: 12,
    marginTop: 2,
    fontFamily: FONT_REGULAR,
  },
  settingTitleBlue: {
    color: COLORS.blue,
  },
  settingTitleRed: {
    color: COLORS.red,
  },
  separator: {
    height: 1,
    backgroundColor: '#eef1f1',
    marginHorizontal: 8,
  },
});
