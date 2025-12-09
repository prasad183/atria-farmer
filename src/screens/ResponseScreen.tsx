import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useRoute } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';
import { Fonts, TextColors, scaleFont } from '../theme/typography';

const { width } = Dimensions.get('window');

const COLORS = {
  bgTop: '#DFF5E3',
  bgBottom: '#E9F8ED',
  green: '#2e7d32',
  greenDark: '#1b5e20',
  greenSoft: '#e8f5e9',
  blue: '#4f8ef7',
  white: '#ffffff',
  grayText: '#455A64',
  subtle: '#9e9e9e',
};

const FONT_REGULAR = Platform.select({ android: 'Roboto', ios: 'System', default: 'System' });
const FONT_MEDIUM = Platform.select({ android: 'Roboto-Medium', ios: 'System', default: 'System' });
const FONT_BOLD = Platform.select({ android: 'Roboto-Bold', ios: 'System', default: 'System' });

export default function ResponseScreen() {
  const route = useRoute<any>();
  const { t } = useLanguage();
  const question: string = route?.params?.question || t('khetMitra.example1');

  return (
    <LinearGradient
      colors={[COLORS.bgTop, COLORS.bgBottom]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
          {/* Header - larger/darker, no background card */}
          <View style={styles.headerRowStandalone}>
            <MaterialIcons name="smart-toy" size={26} color={COLORS.greenDark} style={{ marginRight: 10 }} />
            <Text style={styles.headerTitleStandalone}>{t('response.header')}</Text>
          </View>

          {/* User bubble (right aligned) */}
          <View style={styles.userRow}> 
            <View style={styles.userBubble}>
              <Text style={styles.userText}>{question}</Text>
              <MaterialIcons name="person" size={16} color={COLORS.white} style={{ marginLeft: 8 }} />
            </View>
          </View>

          {/* Bot answer inside thin black bordered box with icon inside */}
          <View style={styles.botRow}>
            <View style={styles.botAnswerBox}>
              <MaterialIcons name="smart-toy" size={22} color={COLORS.greenDark} style={styles.botIcon} />
              <Text style={styles.botText}>
                {t('response.answerText')}
              </Text>
              <View style={styles.voiceWrap}>
                <TouchableOpacity style={styles.playBtn}>
                  <MaterialIcons name="play-arrow" size={20} color={COLORS.white} />
                </TouchableOpacity>
                <View style={styles.progressBar}>
                  <View style={styles.progressFill} />
                </View>
                <Text style={styles.duration}>{t('response.voiceDuration')}</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Input bar */}
        <View style={styles.inputBarWrap}>
          <View style={styles.inputField}>
            <MaterialIcons name="emoji-emotions" size={20} color={COLORS.subtle} style={{ marginRight: 8 }} />
            <TextInput
              placeholder={t('response.messagePlaceholder')}
              placeholderTextColor="#9ca3af"
              style={styles.input}
            />
          </View>
          {/* Small black camera before mic */}
          <TouchableOpacity style={styles.cameraBtn}>
            <MaterialIcons name="photo-camera" size={20} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.micBtn}>
            <MaterialIcons name="keyboard-voice" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const BUBBLE_RADIUS = 20;

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 14,
    paddingTop: 56,
    paddingBottom: 90,
  },
  headerRowStandalone: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  headerTitleStandalone: {
    color: TextColors.accent,
    fontWeight: '700',
    fontSize: scaleFont(22),
    letterSpacing: 0.4,
    fontFamily: Fonts.primaryBold,
  },
  userRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  userBubble: {
    maxWidth: width * 0.78,
    backgroundColor: COLORS.blue,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: BUBBLE_RADIUS,
    borderTopRightRadius: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  userText: {
    color: '#ffffff',
    fontSize: scaleFont(15),
    fontWeight: '600',
    flexShrink: 1,
    fontFamily: Fonts.primaryMedium,
    lineHeight: scaleFont(21),
  },
  botRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 14,
  },
  botAnswerBox: {
    flexShrink: 1,
    maxWidth: width * 0.92,
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 12,
    backgroundColor: 'transparent',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  botIcon: {
    marginBottom: 8,
  },
  botText: {
    color: TextColors.primary,
    fontSize: scaleFont(15),
    lineHeight: scaleFont(22),
    fontFamily: Fonts.primary,
    marginBottom: 12,
  },
  voiceWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  progressBar: {
    flex: 1,
    height: 10,
    borderRadius: 6,
    backgroundColor: '#edf6ef',
    overflow: 'hidden',
    marginRight: 10,
  },
  progressFill: {
    width: '40%',
    height: '100%',
    backgroundColor: COLORS.green,
  },
  duration: {
    color: TextColors.secondary,
    fontWeight: '600',
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(12),
  },
  inputBarWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 10,
    paddingBottom: Platform.OS === 'ios' ? 18 : 12,
    paddingTop: 8,
  },
  inputField: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  input: {
    flex: 1,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    fontFamily: Fonts.primary,
    fontSize: scaleFont(14),
    color: TextColors.primary,
  },
  cameraBtn: {
    position: 'absolute',
    right: 68,
    bottom: Platform.OS === 'ios' ? 22 : 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  micBtn: {
    position: 'absolute',
    right: 18,
    bottom: Platform.OS === 'ios' ? 22 : 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
});
