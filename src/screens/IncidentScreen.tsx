import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Modal,
  Alert,
  Image,
  PermissionsAndroid,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useLanguage } from '../context/LanguageContext';
import { Fonts, TextColors, scaleFont } from '../theme/typography';

function getImagePickerModule(): any | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('react-native-image-picker');
    if (mod?.launchCamera) return mod;
    if (mod?.default?.launchCamera) return mod.default;
    return null;
  } catch {
    return null;
  }
}

type CameraAsset = {
  uri?: string;
};

const { width } = Dimensions.get('window');

const COLORS = {
  bgTop: '#DFF5E3',
  bgBottom: '#E9F8ED',
  white: '#ffffff',
  green: '#2e7d32',
  greenDeep: '#1b5e20',
  greenSoft: '#e8f5e9',
  grayText: '#455A64',
  subtle: '#9e9e9e',
  orange: '#ff9800',
  orangeDeep: '#ef6c00',
};

const FONT_REGULAR = Platform.select({ android: 'Roboto', ios: 'System', default: 'System' });
const FONT_MEDIUM = Platform.select({ android: 'Roboto-Medium', ios: 'System', default: 'System' });
const FONT_BOLD = Platform.select({ android: 'Roboto-Bold', ios: 'System', default: 'System' });

const FIELD_RADIUS = 18;

const DEFAULT_INCIDENTS = [
  'Pest Infestation',
  'Crop Disease',
  'Irrigation Failure',
  'Equipment Breakdown',
  'Livestock Health Issue',
  'Weather Damage',
  'Soil Erosion',
  'Fertilizer Shortage',
  'Labor Shortage',
  'Market Access Delay',
];

export default function IncidentScreen() {
  const { t } = useLanguage();
  const [incidentType, setIncidentType] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const remaining = useMemo(() => `${description.length}/500`, [description]);
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('medium');
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | undefined>();
  const imagePickerRef = useRef<any | null>(getImagePickerModule());

  useEffect(() => {
    if (!imagePickerRef.current) {
      console.warn('react-native-image-picker is not installed. Camera feature will be disabled.');
    }
  }, []);

  const incidentTypeLabel = incidentType || t('incident.typePlaceholder');

  const requestCameraPermission = async () => {
    if (Platform.OS !== 'android') return true;
    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  const handleTakePhoto = async () => {
    const allowed = await requestCameraPermission();
    if (!allowed) {
      Alert.alert('Permission denied', 'Camera access is required to take incident photos.');
      return;
    }

    if (!imagePickerRef.current) {
      Alert.alert('Camera unavailable', 'react-native-image-picker is not installed.');
      return;
    }

    const result = await imagePickerRef.current.launchCamera({ mediaType: 'photo', saveToPhotos: true });
    if (result.didCancel) {
      return;
    }
    if (result.errorCode) {
      Alert.alert('Camera Error', result.errorMessage || 'Unable to open camera');
      return;
    }
    const asset: CameraAsset | undefined = result.assets && result.assets[0];
    if (asset?.uri) {
      setPhotoPreview(asset.uri);
    }
  };

  const handleSubmit = () => {
    if (!incidentType || !title.trim() || !location.trim() || !description.trim()) {
      Alert.alert('Warning', 'Please fill all incident details before submitting.');
      return;
    }

    Alert.alert('Success', t('incident.submitSuccess'));
    setIncidentType('');
    setTitle('');
    setLocation('');
    setDescription('');
    setSeverity('medium');
  };

  return (
    <LinearGradient
      colors={[COLORS.bgTop, COLORS.bgBottom]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradient}
    >
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <MaterialIcons name="report" size={26} color={COLORS.greenDeep} style={{ marginRight: 10 }} />
          <Text style={styles.headerTitle}>{t('incident.header')}</Text>
        </View>

        {/* Incident Type (optional) */}
        <Text style={styles.smallLabel}>{t('incident.type')}</Text>
        <View style={styles.fieldRow}>
          <TouchableOpacity style={[styles.inputField, styles.inputTouchable]} activeOpacity={0.8} onPress={() => setShowTypeModal(true)}>
            <Text style={styles.placeholderText}>
              {incidentTypeLabel}
            </Text>
            <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.subtle} />
          </TouchableOpacity>
        </View>

        {/* Incident Details */}
        <Text style={styles.sectionDivider}>{t('incident.detailsSection')}</Text>

        {/* Incident Title */}
        <Text style={styles.smallLabel}>{t('incident.title')}</Text>
        <View style={styles.fieldRow}>
          <View style={styles.inputField}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={t('incident.titlePlaceholder')}
              placeholderTextColor={COLORS.subtle}
              style={styles.input}
            />
            <MaterialIcons name="keyboard-voice" size={20} color={COLORS.green} />
          </View>
        </View>

        {/* Location */}
        <Text style={styles.smallLabel}>{t('incident.location')}</Text>
        <View style={styles.fieldRow}>
          <View style={styles.inputField}>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder={t('incident.locationPlaceholder')}
              placeholderTextColor={COLORS.subtle}
              style={styles.input}
            />
            <MaterialIcons name="keyboard-voice" size={20} color={COLORS.green} />
          </View>
        </View>

        {/* Description */}
        <Text style={styles.smallLabel}>{t('incident.description')}</Text>
        <View style={styles.fieldRow}>
          <View style={[styles.inputField, styles.textArea]}> 
            <TextInput
              value={description}
              onChangeText={(text) => text.length <= 500 && setDescription(text)}
              placeholder={t('incident.descriptionPlaceholder')}
              placeholderTextColor={COLORS.subtle}
              style={[styles.input, styles.inputMultiline]}
              multiline
            />
            <MaterialIcons name="keyboard-voice" size={20} color={COLORS.green} />
          </View>
          <Text style={styles.counterText}>{remaining}</Text>
        </View>

        {/* Incident Photo */}
        <Text style={styles.smallLabel}>{t('incident.photo')}</Text>
        {photoPreview ? (
          <Image source={{ uri: photoPreview }} style={styles.previewImage} />
        ) : null}
        <TouchableOpacity activeOpacity={0.8} style={styles.photoBtn} onPress={handleTakePhoto}>
          <MaterialIcons name="photo-camera" size={20} color={COLORS.white} style={{ marginRight: 8 }} />
          <Text style={styles.photoBtnText}>{t('incident.takePhoto')}</Text>
        </TouchableOpacity>

        {/* Severity */}
        <Text style={styles.sectionTitle}>{t('incident.severity')}</Text>
        <View style={styles.severityRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setSeverity('low')}
            style={[styles.severityChip, severity === 'low' && styles.severityLowSelected]}
          >
            <Text style={[styles.severityText, severity === 'low' && styles.severityTextSelected]}>{t('incident.severityLow')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setSeverity('medium')}
            style={[styles.severityChip, styles.severityMedium, severity === 'medium' && styles.severityMediumSelected]}
          >
            <Text style={[styles.severityText, severity === 'medium' && styles.severityMediumTextSelected]}>{t('incident.severityMedium')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setSeverity('high')}
            style={[styles.severityChip, severity === 'high' && styles.severityHighSelected]}
          >
            <Text style={[styles.severityText, severity === 'high' && styles.severityTextSelected]}>{t('incident.severityHigh')}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity activeOpacity={0.9} style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>{t('incident.submit')}</Text>
        </TouchableOpacity>

        {/* Bottom spacer for tab bar */}
        <View style={{ height: Platform.OS === 'ios' ? 90 : 80 }} />
      </ScrollView>

      <Modal visible={showTypeModal} transparent animationType="fade" onRequestClose={() => setShowTypeModal(false)}>
        <View style={styles.typeModalBackdrop}>
          <View style={styles.typeModalCard}>
            {DEFAULT_INCIDENTS.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.typeOption}
                activeOpacity={0.8}
                onPress={() => {
                  setIncidentType(item);
                  setShowTypeModal(false);
                }}
              >
                <Text style={styles.typeOptionText}>{item}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.typeCancel} onPress={() => setShowTypeModal(false)}>
              <Text style={styles.typeCancelText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 56,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    color: COLORS.greenDeep,
    fontSize: scaleFont(22),
    fontWeight: '700',
    letterSpacing: 0.4,
    fontFamily: Fonts.primaryBold,
  },
  smallLabel: {
    color: TextColors.primary,
    fontSize: scaleFont(13),
    fontWeight: '700',
    marginBottom: 6,
    fontFamily: Fonts.primaryBold,
    letterSpacing: 0.3,
  },
  sectionDivider: {
    color: TextColors.primary,
    fontSize: scaleFont(15),
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 8,
    fontFamily: Fonts.primaryBold,
  },
  fieldRow: {
    marginBottom: 12,
  },
  inputField: {
    backgroundColor: COLORS.white,
    borderRadius: FIELD_RADIUS,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputTouchable: {
    paddingVertical: 14,
  },
  input: {
    flex: 1,
    marginRight: 8,
    color: TextColors.primary,
    fontFamily: Fonts.primary,
    fontSize: scaleFont(14),
    lineHeight: scaleFont(20),
  },
  placeholderText: {
    color: TextColors.secondary,
    flex: 1,
    fontFamily: Fonts.primary,
    fontSize: scaleFont(14),
  },
  textArea: {
    minHeight: 110,
    alignItems: 'flex-start',
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  counterText: {
    alignSelf: 'flex-end',
    color: TextColors.secondary,
    marginTop: 6,
    fontSize: scaleFont(12),
    fontFamily: Fonts.primaryMedium,
  },
  photoBtn: {
    marginTop: 6,
    backgroundColor: COLORS.green,
    borderRadius: FIELD_RADIUS,
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  photoBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: scaleFont(16),
    letterSpacing: 0.5,
    fontFamily: Fonts.primaryBold,
    textTransform: 'uppercase',
  },
  previewImage: {
    width: '100%',
    height: width * 0.5,
    borderRadius: FIELD_RADIUS,
    marginBottom: 10,
    backgroundColor: '#f3f4f6',
  },
  submitBtn: {
    marginTop: 18,
    backgroundColor: COLORS.green,
    borderRadius: FIELD_RADIUS,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  submitBtnText: {
    color: '#ffffff',
    fontFamily: Fonts.primaryBold,
    fontSize: scaleFont(16),
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    marginTop: 18,
    marginBottom: 10,
    color: COLORS.greenDeep,
    fontWeight: '700',
    fontFamily: Fonts.primaryBold,
    fontSize: scaleFont(18),
    letterSpacing: 0.3,
  },
  severityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  severityChip: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: FIELD_RADIUS,
    paddingVertical: 10,
    marginRight: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  severityText: {
    color: TextColors.secondary,
    fontWeight: '700',
    fontFamily: Fonts.primaryBold,
    fontSize: scaleFont(13),
    letterSpacing: 0.3,
  },
  severityTextSelected: {
    color: COLORS.greenDeep,
    fontWeight: '700',
    fontFamily: Fonts.primaryBold,
  },
  severityLowSelected: {
    borderWidth: 2,
    borderColor: '#a5d6a7',
  },
  severityMedium: {
    marginHorizontal: 10,
  },
  severityMediumSelected: {
    backgroundColor: '#ffe0b2',
    borderWidth: 2,
    borderColor: COLORS.orange,
  },
  severityMediumTextSelected: {
    color: COLORS.orangeDeep,
    fontWeight: '700',
    fontFamily: Fonts.primaryBold,
  },
  severityHighSelected: {
    borderWidth: 2,
    borderColor: '#ef9a9a',
  },
  typeModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  typeModalCard: {
    width: '85%',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  typeOption: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
  },
  typeOptionText: {
    fontFamily: Fonts.primary,
    fontSize: scaleFont(14),
    color: TextColors.primary,
  },
  typeCancel: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#e6f4ea',
  },
  typeCancelText: {
    textAlign: 'center',
    fontFamily: Fonts.primaryMedium,
    fontSize: scaleFont(14),
    color: TextColors.accent,
  },
});
