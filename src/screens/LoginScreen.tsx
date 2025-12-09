import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Dimensions,
  Image,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Fonts, TextColors, scaleFont } from '../theme/typography';
import { loginWithCredentials } from '../api/auth';

const COLORS = {
  primaryGreen: '#2e7d32',
  accentGreen: '#4caf50',
  lightBg: '#f0fff4',
  buttonBlue: '#90caf9',
  orangeInfo: '#ffb74d',
  orangeBright: '#ff9800',
  textGray: '#616161',
  card: '#FFFFFF',
  border: '#E5E7EB',
  shadow: '#000000',
  inputPlaceholder: '#9CA3AF',
  tealMint: '#78cbb8',
  tealMintLight: '#d6f5eb',
};

const logoImage = require('../assets/image.jpeg');

const FONT_REGULAR = Platform.select({ android: 'Roboto', ios: 'System', default: 'System' });
const FONT_MEDIUM = Platform.select({ android: 'Roboto-Medium', ios: 'System', default: 'System' });
const FONT_BOLD = Platform.select({ android: 'Roboto-Bold', ios: 'System', default: 'System' });

const { width } = Dimensions.get('window');
const horizontalPad = 16;
const cardMaxWidth = Math.min(420, width - horizontalPad * 2);

// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
export type Role = 'farmer' | 'podLeader';

export default function LoginScreen() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const [activeRole, setActiveRole] = useState<'farmer' | 'podLeader'>('farmer');
  const [farmerUsername, setFarmerUsername] = useState('');
  const [farmerPassword, setFarmerPassword] = useState('');
  const [leaderUsername, setLeaderUsername] = useState('');
  const [leaderPassword, setLeaderPassword] = useState('');
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isFarmer = activeRole === 'farmer';

  const title = useMemo(
    () => (isFarmer ? t('login.farmerHeader') : t('login.leaderHeader')),
    [isFarmer, t]
  );

  const usernamePlaceholder = useMemo(
    () => (isFarmer ? t('login.usernameFarmer') : t('login.usernameLeader')),
    [isFarmer, t]
  );

  const passwordPlaceholder = useMemo(
    () => (isFarmer ? t('login.passwordFarmer') : t('login.passwordLeader')),
    [isFarmer, t]
  );

  const currentUsername = isFarmer ? farmerUsername : leaderUsername;
  const currentPassword = isFarmer ? farmerPassword : leaderPassword;

  function onToggle(role: 'farmer' | 'podLeader') {
    if (role === activeRole) return;
    setActiveRole(role);
    setErrorKey(null);
  }

  async function handleLogin() {
    const trimmedUsername = currentUsername.trim();
    const trimmedPassword = currentPassword.trim();
    if (!trimmedUsername || !trimmedPassword) {
      Alert.alert(t('login.alertTitle'), 'Please enter username and password.');
      return;
    }

    const normalizedUsername = trimmedUsername.toLowerCase();
    const profileName = isFarmer ? `Farmer ${trimmedUsername}` : `Leader ${trimmedUsername}`;
    const role: 'farmer' | 'podLeader' = isFarmer ? 'farmer' : 'podLeader';
    setErrorKey(null);
    try {
      setSubmitting(true);
      const response = await loginWithCredentials({
        username: normalizedUsername,
        password: trimmedPassword,
        role,
      });
      login({
        ...response.user,
        token: response.token,
      });
      Alert.alert(t('login.alertTitle'), isFarmer ? t('login.loggedFarmer') : t('login.loggedLeader'));

      if (isFarmer) {
        setFarmerUsername(trimmedUsername);
        setFarmerPassword(trimmedPassword);
      } else {
        setLeaderUsername(trimmedUsername);
        setLeaderPassword(trimmedPassword);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign in right now. Please try again.';
      Alert.alert(t('login.alertTitle'), message);
      setErrorKey('login.error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <LinearGradient
      colors={['#DFF5E3', '#E9F8ED']}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradient}
    >
      <ScrollView contentContainerStyle={styles.scroll} style={styles.screen}>
        <View style={styles.bgBubbleTop} />
        <View style={styles.bgBubbleBottom} />

        {/* Header */}
        <View style={styles.headerWrap}>
          <Image source={logoImage} style={styles.logo} resizeMode="contain" />
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Atria Farmer</Text>
            <Text style={styles.headerSubtitle}>{t('login.subtitle')}</Text>
          </View>
        </View>

        {/* Role selection */}
        <View style={[styles.rolesRow, styles.cardGutter]}>
          <RoleCard
            title={t('login.podLeader')}
            subtitle={t('login.podLeaderSubtitle')}
            active={activeRole === 'podLeader'}
            onPress={() => onToggle('podLeader')}
            icon={
              <MaterialIcons 
                name="supervisor-account" 
                size={16} 
                color={activeRole === 'podLeader' ? '#FFFFFF' : COLORS.buttonBlue} 
              />
            }
            style={{ marginRight: 12 }}
          />
          <RoleCard
            title={t('login.farmer')}
            subtitle={t('login.farmerSubtitle')}
            active={activeRole === 'farmer'}
            onPress={() => onToggle('farmer')}
            icon={
              <FontAwesome5 
                name="user" 
                solid 
                size={14} 
                color={activeRole === 'farmer' ? '#FFFFFF' : COLORS.primaryGreen} 
              />
            }
          />
        </View>

        {/* Login card */}
        <View style={[styles.card, styles.cardGutter]}>
          <Text style={styles.cardTitle}>{title}</Text>

          <View style={styles.formWrap}>
            <View style={styles.spacerSm} />
            <Input
              placeholder={usernamePlaceholder}
              leftIcon={
                <MaterialIcons
                  name={isFarmer ? 'person' : 'person-outline'}
                  size={20}
                  color={COLORS.primaryGreen}
                />
              }
              value={currentUsername}
              onChangeText={(text) => {
                if (isFarmer) {
                  setFarmerUsername(text);
                } else {
                  setLeaderUsername(text);
                }
              }}
              autoCapitalize="none"
              returnKeyType="next"
            />
            <View style={styles.spacerSm} />
            <Input
              placeholder={passwordPlaceholder}
              leftIcon={
                <MaterialIcons
                  name={isFarmer ? 'lock' : 'lock-outline'}
                  size={20}
                  color={COLORS.primaryGreen}
                />
              }
              secureTextEntry
              value={currentPassword}
              onChangeText={(text) => {
                if (isFarmer) {
                  setFarmerPassword(text);
                } else {
                  setLeaderPassword(text);
                }
              }}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
            {errorKey ? (
              <Text style={styles.errorText}>{t(errorKey)}</Text>
            ) : null}
            <View style={styles.forgotWrap}>
              <Pressable>
                <Text style={styles.forgotText}>{t('login.forgot')}</Text>
              </Pressable>
            </View>
            <PrimaryButton title={t('login.button')} onPress={handleLogin} loading={submitting} />
          </View>
        </View>

        {/* Quick Login (Demo) */}
        <View style={[styles.card, styles.cardGutter]}>
          <View style={styles.sectionTitleRow}>
            <Text style={{ fontSize: 18, color: COLORS.orangeInfo, marginRight: 6 }}>▶</Text>
            <Text style={styles.sectionTitle}>{t('login.quickHeader')}</Text>
          </View>
          <View style={styles.demoRow}>
            <PillButton
              title={t('login.demoFarmer')}
              backgroundColor={COLORS.tealMintLight}
              textColor={COLORS.primaryGreen}
              left={<FontAwesome5 name="user" size={16} color={COLORS.primaryGreen} />}
              style={styles.demoBtn}
              onPress={() => {
                setActiveRole('farmer');
                setFarmerUsername('rama');
                setFarmerPassword('farmer123');
                setErrorKey(null);
              }}
            />
            <PillButton
              title={t('login.demoLeader')}
              backgroundColor={COLORS.tealMintLight}
              textColor={COLORS.primaryGreen}
              left={<MaterialIcons name="supervisor-account" size={18} color={COLORS.primaryGreen} />}
              style={styles.demoBtn}
              onPress={() => {
                setActiveRole('podLeader');
                setLeaderUsername('devi');
                setLeaderPassword('leader123');
                setErrorKey(null);
              }}
            />
          </View>
        </View>

        {/* Demo Credentials */}
        <View style={[styles.card, styles.cardGutter, styles.credCard]}>
          <View style={styles.credHeaderRow}>
            <Text style={{ fontSize: 18, marginRight: 6 }}>ℹ️</Text>
            <Text style={styles.credHeaderText}>{t('login.demoCredentials')}</Text>
          </View>
          <CredRow
            icon={<FontAwesome5 name="user" size={14} color={COLORS.primaryGreen} />}
            label={t('login.roleFarmerLabel')}
            value={t('login.demoFarmerValue')}
          />
          <CredRow
            icon={<MaterialIcons name="supervisor-account" size={16} color={COLORS.primaryGreen} />}
            label={t('login.roleLeaderLabel')}
            value={t('login.demoLeaderValue')}
          />
        </View>

        <View style={styles.footerSpace} />
      </ScrollView>
    </LinearGradient>
  );
}

/* Components */

function RoleCard({
  title,
  subtitle,
  active,
  onPress,
  icon,
  style,
}: {
  title: string;
  subtitle: string;
  active: boolean;
  onPress: () => void;
  icon: React.ReactNode;
  style?: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.roleCard,
        {
          backgroundColor: active ? COLORS.primaryGreen : COLORS.card,
          borderColor: active ? COLORS.primaryGreen : COLORS.primaryGreen,
        },
        style,
      ]}
    >
      <View style={[styles.roleIconWrap, { backgroundColor: active ? 'rgba(255,255,255,0.18)' : `${COLORS.buttonBlue}22` }]}>
        {icon}
      </View>
      <Text style={[styles.roleTitle, { color: active ? '#FFFFFF' : '#374151' }]}>
        {title}
      </Text>
      <Text style={[styles.roleSubtitle, { color: active ? 'rgba(255,255,255,0.9)' : COLORS.textGray }]}>
        {subtitle}
      </Text>
    </Pressable>
  );
}

function Input({
  leftIcon,
  ...rest
}: {
  leftIcon?: React.ReactNode;
} & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.inputField}>
      {leftIcon ? <View style={styles.leftIconWrap}>{leftIcon}</View> : null}
      <TextInput
        placeholderTextColor={COLORS.inputPlaceholder}
        style={styles.input}
        {...rest}
      />
    </View>
  );
}

function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const isDisabled = disabled || loading;
  return (
    <Pressable onPress={onPress} style={[styles.primaryBtn, isDisabled && styles.primaryBtnDisabled]} disabled={isDisabled}>
      {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryBtnText}>{title}</Text>}
    </Pressable>
  );
}

function PillButton({
  title,
  backgroundColor,
  textColor,
  style,
  left,
  onPress,
}: {
  title: string;
  backgroundColor: string;
  textColor: string;
  style?: object;
  left?: React.ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.pillBtn, { backgroundColor }, style]}>
      <View style={styles.pillRow}>
        {left ? <View style={styles.pillIconChip}>{left}</View> : null}
        <Text style={[styles.pillTitle, { color: textColor }]}>{title}</Text>
      </View>
    </Pressable>
  );
}

function CredRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.credRow}>
      <View style={{ width: 22, alignItems: 'center' }}>{icon}</View>
      <Text style={styles.credLabel}>{label}</Text>
      <Text style={styles.credValue}>{` ${value}`}</Text>
    </View>
  );
}

/* Styles */

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scroll: {
    padding: horizontalPad,
    paddingTop: 44,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  bgBubbleTop: {
    position: 'absolute',
    top: -120,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#e6ffe9',
  },
  bgBubbleBottom: {
    position: 'absolute',
    bottom: -140,
    right: -120,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: '#f6fff8',
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 10,
  },
  headerWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  headerTextWrap: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: scaleFont(28),
    fontWeight: '700',
    color: TextColors.accent,
    letterSpacing: 0.4,
    fontFamily: Fonts.primaryBold,
  },
  headerSubtitle: {
    marginTop: 6,
    color: TextColors.secondary,
    fontFamily: Fonts.primary,
    fontSize: scaleFont(14),
    lineHeight: scaleFont(20),
  },
  footerSpace: {
    height: 100, // Add some space at the bottom
  },

  /* Roles */
  rolesRow: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: cardMaxWidth,
  },
  roleCard: {
    flex: 1,
    borderRadius: 15,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  roleIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  roleTitle: {
    fontSize: scaleFont(16),
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
    fontFamily: Fonts.primaryMedium,
    letterSpacing: 0.3,
  },
  roleSubtitle: {
    fontSize: scaleFont(13),
    textAlign: 'center',
    fontFamily: Fonts.primary,
    color: TextColors.secondary,
    lineHeight: scaleFont(18),
  },

  /* Common card */
  cardGutter: {
    marginTop: 16,
  },
  card: {
    width: '100%',
    maxWidth: cardMaxWidth,
    backgroundColor: COLORS.card,
    borderRadius: 15,
    padding: 16,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    alignSelf: 'center',
    color: TextColors.accent,
    fontWeight: '700',
    fontSize: scaleFont(22),
    fontFamily: Fonts.primaryBold,
    letterSpacing: 0.4,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.orangeBright,
    fontWeight: '700',
    fontSize: scaleFont(18),
    fontFamily: Fonts.primarySemiBold,
    letterSpacing: 0.3,
  },
  formWrap: {
    width: '100%',
  },

  /* Inputs */
  spacerSm: { height: 12 },
  inputField: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    height: 56,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  leftIconWrap: {
    marginRight: 10,
    width: 22,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: scaleFont(15),
    color: TextColors.primary,
    fontFamily: Fonts.primary,
    lineHeight: scaleFont(22),
  },

  forgotWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  forgotText: {
    color: TextColors.accent,
    fontWeight: '600',
    fontSize: scaleFont(13),
    fontFamily: Fonts.primaryMedium,
  },
  errorText: {
    color: '#d32f2f',
    marginTop: 8,
    fontSize: scaleFont(12),
    fontWeight: '600',
    fontFamily: Fonts.primaryMedium,
  },

  /* Primary button */
  primaryBtn: {
    marginTop: 12,
    backgroundColor: COLORS.primaryGreen,
    paddingVertical: 12,
    borderRadius: 15,
    alignItems: 'center',
  },
  primaryBtnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: scaleFont(16),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: Fonts.primaryMedium,
  },

  /* Demo pills */
  demoRow: {
    flexDirection: 'row',
    width: '100%',
  },
  demoBtn: {
    flex: 1,
    marginRight: 12,
  },
  pillBtn: {
    borderRadius: 15,
    paddingVertical: 12,
    alignItems: 'center',
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillIconChip: {
    marginRight: 8,
  },
  pillTitle: {
    fontWeight: '600',
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(14),
  },

  /* Credentials card */
  credCard: {
    borderWidth: 1,
    borderColor: '#ef9a9a',
    backgroundColor: '#ffebee',
  },
  credHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  credHeaderText: {
    color: '#d32f2f',
    fontWeight: '700',
    fontSize: scaleFont(16),
    fontFamily: Fonts.primaryBold,
    letterSpacing: 0.3,
  },
  credRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  credLabel: {
    color: '#d32f2f',
    fontWeight: '600',
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(13),
  },
  credValue: {
    color: '#d32f2f',
    fontFamily: Fonts.primary,
    fontSize: scaleFont(13),
  },
});