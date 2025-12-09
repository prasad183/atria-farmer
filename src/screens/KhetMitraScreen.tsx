import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ScrollView, Modal, TextInput, PermissionsAndroid, Platform, ActivityIndicator, Linking } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';
import { Fonts, TextColors, scaleFont } from '../theme/typography';

const { width } = Dimensions.get('window');
const GREEN = '#2e7d32';
const LIGHT_GREEN = '#e8f5e9';

function getVoiceModule(): any | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('@react-native-voice/voice');
    return mod?.default || mod;
  } catch {
    return null;
  }
}

export default function KhetMitraScreen() {
  const navigation = useNavigation<any>();
  const { t } = useLanguage();
  const Voice = getVoiceModule();
  const [showAsk, setShowAsk] = useState(false);
  const [question, setQuestion] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechReady, setSpeechReady] = useState(!!Voice);
  const listenTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const recognizedTextRef = useRef<string>('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [permissionBlocked, setPermissionBlocked] = useState(false);

  const exampleKeys = ['khetMitra.example1', 'khetMitra.example2', 'khetMitra.example3', 'khetMitra.example4', 'khetMitra.example5', 'khetMitra.example6'];

  useEffect(() => {
    if (!Voice) return;
    Voice.onSpeechStart = () => {
      setIsListening(true);
      setVoiceError(null);
    };
    Voice.onSpeechResults = onSpeechResults as any;
    Voice.onSpeechError = onSpeechError as any;
    Voice.onSpeechEnd = onSpeechEnd as any;
    return () => {
      if (Voice?.destroy) Voice.destroy().catch(() => {});
      if (Voice?.removeAllListeners) Voice.removeAllListeners();
      if (listenTimeoutRef.current) clearTimeout(listenTimeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Voice]);

  function onSpeechResults(e: any) {
    const first = e?.value && e.value[0];
    if (first) {
      recognizedTextRef.current = first;
      setQuestion(first);
      if (listenTimeoutRef.current) {
        clearTimeout(listenTimeoutRef.current);
        listenTimeoutRef.current = null;
      }
    }
  }
  function onSpeechError(e: any) {
    setIsListening(false);
    setSpeechReady(false);
    setVoiceError(e?.error?.message || t('khetMitra.voiceUnavailable'));
    setShowAsk(true);
  }
  function onSpeechEnd(_e: any) {
    setIsListening(false);
    if (listenTimeoutRef.current) {
      clearTimeout(listenTimeoutRef.current);
      listenTimeoutRef.current = null;
    }
    const q = recognizedTextRef.current.trim() || (question || '').trim();
    if (q.length > 0) {
      setTimeout(() => {
        handleAskDirectly(q);
      }, 200);
    } else {
      setShowAsk(true);
    }
  }

  async function requestMic(): Promise<'granted' | 'denied' | 'never'> {
    if (Platform.OS !== 'android') return 'granted';
    const permission = PermissionsAndroid.PERMISSIONS.RECORD_AUDIO;
    const already = await PermissionsAndroid.check(permission);
    if (already) return 'granted';
    const status = await PermissionsAndroid.request(permission);
    if (status === PermissionsAndroid.RESULTS.GRANTED) return 'granted';
    if (status === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) return 'never';
    return 'denied';
  }

  async function startListening() {
    if (listenTimeoutRef.current) {
      clearTimeout(listenTimeoutRef.current);
      listenTimeoutRef.current = null;
    }

    setVoiceError(null);
    setPermissionBlocked(false);
    setQuestion('');
    recognizedTextRef.current = '';
    setShowAsk(true);
    setIsListening(true);

    listenTimeoutRef.current = setTimeout(() => {
      const defaultQuestion = 'How is weather today?';
      recognizedTextRef.current = defaultQuestion;
      setQuestion(defaultQuestion);
      setIsListening(false);
      handleAskDirectly(defaultQuestion);
    }, 2000);
  }

  async function stopAndConfirm() {
    try {
      await Voice?.stop?.();
    } catch {}
    const q = (recognizedTextRef.current || question || '').trim();
    if (q.length > 0) {
      handleAskDirectly(q);
    } else {
      setShowAsk(true);
    }
  }

  function handleAskDirectly(q: string) {
    const finalQuestion = q.trim() || 'When should I water my crops?';
    setShowAsk(false);
    setIsListening(false);
    recognizedTextRef.current = finalQuestion;
    if (listenTimeoutRef.current) {
      clearTimeout(listenTimeoutRef.current);
      listenTimeoutRef.current = null;
    }
    setTimeout(() => {
      navigation.navigate('Response', { question: finalQuestion });
    }, 100);
  }

  function handleAsk() {
    const q = (recognizedTextRef.current || question || '').trim() || 'When should I water my crops?';
    handleAskDirectly(q);
  }

  function openSettings() {
    Linking.openSettings().catch(() => {
      setVoiceError(t('khetMitra.settingsError'));
    });
  }

  return (
    <LinearGradient
      colors={['#DFF5E3', '#E9F8ED']}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradient}
    >
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        {/* Top Title Section */}
        <View style={styles.topHeader}>
          <MaterialIcons name="keyboard-voice" size={30} color={GREEN} style={styles.topHeaderIcon} />
          <Text style={styles.topTitle}>{t('khetMitra.title')}</Text>
        </View>

        {/* Large Central Mic Button */}
        <TouchableOpacity activeOpacity={0.7} style={styles.centerMicWrap} onPress={startListening}>
          <LinearGradient
            colors={['#43a047', '#2e7d32']}
            start={{ x: 0.6, y: 0 }}
            end={{ x: 0.3, y: 1 }}
            style={styles.micButtonCircle}
          >
            <View style={styles.micInnerCol}>
              <MaterialIcons name="keyboard-voice" size={96} color="#fff" />
              <Text style={styles.micButtonLabel}>{t('khetMitra.tapToSpeak')}</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Try Saying Card */}
        <View style={styles.tryCard}>
          <Text style={styles.tryTitle}>{t('khetMitra.trySaying')}</Text>
          {exampleKeys.map((key) => (
            <View style={styles.exampleRow} key={key}>
              <View style={styles.questionChip}>
                <MaterialIcons name="help" size={14} color={GREEN} />
              </View>
              <Text style={styles.exampleText}>{t(key)}</Text>
            </View>
          ))}
          <Text style={styles.tryFooterHint}>{t('khetMitra.speakHint')}</Text>
        </View>
      </ScrollView>

      {/* Ask / Voice Modal */}
      <Modal visible={showAsk} transparent animationType="fade" onRequestClose={() => setShowAsk(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{isListening ? t('khetMitra.listeningTitle') : t('khetMitra.askTitle')}</Text>

            {isListening ? (
              <View style={styles.listeningRow}>
                <ActivityIndicator color={GREEN} size="small" style={{ marginRight: 8 }} />
                <Text style={styles.listeningText}>{t('common.speakNow')}</Text>
              </View>
            ) : null}

            <View style={styles.modalInputField}>
              <MaterialIcons name={isListening ? 'mic' : 'mic-none'} size={18} color={GREEN} />
              <TextInput
                value={question}
                onChangeText={(text) => {
                  setQuestion(text);
                  recognizedTextRef.current = text;
                }}
                placeholder={t('khetMitra.inputPlaceholder')}
                placeholderTextColor="#98a2ad"
                style={styles.modalInput}
                autoFocus={!isListening}
              />
            </View>
            {voiceError ? <Text style={styles.errorText}>{voiceError}</Text> : null}
            {permissionBlocked ? (
              <TouchableOpacity style={styles.settingsBtn} onPress={openSettings}>
                <Text style={styles.settingsBtnText}>{t('common.openSettings')}</Text>
              </TouchableOpacity>
            ) : null}
            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: '#eef3ef' }]} onPress={() => setShowAsk(false)}>
                <Text style={[styles.modalBtnText, { color: '#374151' }]}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              {isListening ? (
                <TouchableOpacity style={[styles.modalBtn, { backgroundColor: GREEN }]} onPress={stopAndConfirm}>
                  <Text style={[styles.modalBtnText, { color: '#fff' }]}>{t('common.send')}</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={[styles.modalBtn, { backgroundColor: GREEN }]} onPress={handleAsk}>
                  <Text style={[styles.modalBtnText, { color: '#fff' }]}>{t('common.ask')}</Text>
                </TouchableOpacity>
              )}
            </View>
            {!speechReady ? (
              <Text style={{ marginTop: 8, color: '#b71c1c' }}>{t('khetMitra.voiceUnavailable')}</Text>
            ) : null}
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const CARD_RADIUS = 18;
const MIC_BUTTON_SIZE = Math.max(200, Math.min(width * 0.62, 260));

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  scroll: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    flexGrow: 1,
    paddingBottom: 35,
    paddingTop: 60,
    backgroundColor: 'transparent',
    minHeight: '100%',
  },
  topHeader: {
    alignItems: 'center',
    marginBottom: 28,
    marginTop: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  topHeaderIcon: {
    marginRight: 8,
  },
  topTitle: {
    fontSize: scaleFont(24),
    fontWeight: '700',
    color: TextColors.accent,
    letterSpacing: 0.4,
    fontFamily: Fonts.primaryBold,
  },
  centerMicWrap: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 8,
  },
  micButtonCircle: {
    width: MIC_BUTTON_SIZE,
    height: MIC_BUTTON_SIZE,
    borderRadius: MIC_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1a6332cc',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 14,
    borderWidth: 10,
    borderColor: '#e2f8e5',
  },
  micInnerCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButtonLabel: {
    marginTop: 10,
    fontSize: scaleFont(16),
    color: '#eaf8ec',
    fontWeight: '600',
    letterSpacing: 0.3,
    fontFamily: Fonts.primaryMedium,
  },
  tryCard: {
    marginTop: 5,
    width: width * 0.90,
    borderRadius: CARD_RADIUS,
    backgroundColor: '#fff',
    paddingVertical: 22,
    paddingHorizontal: 18,
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 5,
    alignSelf: 'center',
    marginBottom: 42,
  },
  tryTitle: {
    color: TextColors.accent,
    fontWeight: '700',
    fontSize: scaleFont(18),
    marginBottom: 19,
    fontFamily: Fonts.primaryBold,
  },
  exampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },
  questionChip: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#e6f4ea',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  exampleText: {
    fontSize: scaleFont(15),
    color: TextColors.primary,
    letterSpacing: 0.16,
    flexShrink: 1,
    fontFamily: Fonts.primary,
    lineHeight: scaleFont(21),
  },
  tryFooterHint: {
    marginTop: 10,
    color: TextColors.secondary,
    fontSize: scaleFont(12),
    textAlign: 'center',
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
    padding: 16,
  },
  modalTitle: {
    alignSelf: 'center',
    color: TextColors.accent,
    fontWeight: '700',
    marginBottom: 12,
    fontSize: scaleFont(18),
    fontFamily: Fonts.primaryBold,
  },
  modalInputField: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 10,
    height: 48,
    backgroundColor: '#fff',
  },
  modalInput: {
    marginLeft: 8,
    flex: 1,
    fontFamily: Fonts.primary,
    fontSize: scaleFont(14),
    color: TextColors.primary,
  },
  listeningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
  },
  modalBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginLeft: 8,
  },
  modalBtnText: {
    fontWeight: '600',
    fontFamily: Fonts.primaryMedium,
    letterSpacing: 0.4,
    fontSize: scaleFont(14),
  },
  errorText: {
    marginTop: 8,
    color: '#b71c1c',
    fontSize: scaleFont(12),
    fontFamily: Fonts.primaryMedium,
  },
  settingsBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#e6f4ea',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  settingsBtnText: {
    color: TextColors.accent,
    fontWeight: '600',
    fontSize: scaleFont(12),
    fontFamily: Fonts.primaryMedium,
    letterSpacing: 0.3,
  },
  listeningText: {
    color: TextColors.secondary,
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(13),
  },
});
