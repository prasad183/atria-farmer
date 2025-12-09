import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';
import { Fonts, TextColors, scaleFont } from '../theme/typography';

const BACKGROUND_GRADIENT: string[] = ['#DFF5E3', '#E9F8ED'];

const COLORS = {
  green: '#00994C',
  greenSoft: '#E6F4EA',
  white: '#FFFFFF',
  text: '#263238',
  blue: '#1e88e5',
  blueDeep: '#1565c0',
  gray: '#90A4AE',
  grayBorder: '#E3E7EA',
  orange: '#FB8C00',
  red: '#E53935',
};

const FONT_REGULAR = Platform.select({ android: 'Roboto', ios: 'System', default: 'System' });
const FONT_MEDIUM = Platform.select({ android: 'Roboto-Medium', ios: 'System', default: 'System' });
const FONT_BOLD = Platform.select({ android: 'Roboto-Bold', ios: 'System', default: 'System' });

type TaskData = {
  outlineColor: string;
  iconName: string;
  iconType: 'MaterialCommunityIcons' | 'MaterialIcons';
  iconBg: string;
  titleKey: string;
  time: string;
  durationMinutes: number;
  block: string;
  plot: string;
  statusIconName: string;
  statusIconColor: string;
  materialsKeys: string[];
  instructionKeys: string[];
};

export default function TaskDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { t } = useLanguage();
  const taskParams = (route.params as { task?: TaskData })?.task;
  const task: TaskData = taskParams || {
    outlineColor: COLORS.red,
    iconName: 'spray-bottle',
    iconType: 'MaterialCommunityIcons',
    iconBg: COLORS.red,
    titleKey: 'task.spray',
    time: '09:30 AM',
    durationMinutes: 30,
    block: '1',
    plot: 'A',
    statusIconName: 'check-circle',
    statusIconColor: COLORS.green,
    materialsKeys: [
      'task.material.neemOil',
      'task.material.sprayBottle',
      'task.material.water',
      'task.material.gloves',
    ],
    instructionKeys: [
      'task.instruction.mixNeem',
      'task.instruction.fillSpray',
      'task.instruction.sprayEvenly',
      'task.instruction.focusUnderside',
      'task.instruction.avoidSun',
    ],
  };

  const IconComponent = task.iconType === 'MaterialCommunityIcons' ? MaterialCommunityIcons : MaterialIcons;
  const iconElement = <IconComponent name={task.iconName as any} size={20} color={COLORS.white} />;
  const statusIconElement = <MaterialIcons name={task.statusIconName as any} size={18} color={task.statusIconColor} />;

  return (
    <LinearGradient colors={BACKGROUND_GRADIENT} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        {/* Header with back button and title */}
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.green} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <View style={styles.titleIconCircle}>
              <MaterialIcons name="task" size={20} color={COLORS.white} />
            </View>
            <Text style={styles.headerTitle}>{t('task.detailsHeader')}</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        {/* Task Info Card - Same style as TaskCard */}
        <View style={[styles.cardOutline, { borderColor: task.outlineColor }]}>
          <View style={styles.card}>
            {/* Top meta row */}
            <View style={styles.cardMetaRow}>
              <View style={styles.metaLeft}>
                <MaterialIcons name="access-time" size={16} color={COLORS.green} style={{ marginRight: 6 }} />
                <Text style={styles.metaText}>{task.time}</Text>
              </View>
              <View style={styles.metaRight}>
                <MaterialIcons name="timer" size={16} color={COLORS.green} style={{ marginRight: 6 }} />
                <Text style={styles.metaText}>{`${task.durationMinutes} ${t('task.minutes')}`}</Text>
              </View>
            </View>

            {/* Title row */}
            <View style={styles.titleRow}>
              <View style={[styles.iconCircle, { backgroundColor: task.iconBg }]}>{iconElement}</View>
              <Text style={styles.title}>{t(task.titleKey)}</Text>
              <View style={styles.greenCircle}>
                <MaterialIcons name="volume-up" size={18} color={COLORS.white} />
              </View>
            </View>

            {/* Bottom info row */}
            <View style={styles.bottomRow}>
              <View style={styles.bottomItem}>
                <View style={[styles.squareChip, { backgroundColor: '#ffe9cc' }]}>
                  <MaterialIcons name="calendar-month" size={14} color={COLORS.orange} />
                </View>
                <Text style={styles.bottomText}>{`${t('task.block')} ${task.block}`}</Text>
              </View>
              <View style={styles.bottomItem}>
                {statusIconElement}
              </View>
              <View style={styles.bottomItem}>
                <View style={[styles.squareChip, { backgroundColor: '#e6f4ea' }]}>
                  <MaterialIcons name="place" size={14} color={COLORS.green} />
                </View>
                <Text style={styles.bottomText}>{`${t('task.plot')} ${task.plot}`}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Required Materials Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="inventory-2" size={20} color={COLORS.green} style={{ marginRight: 8 }} />
            <Text style={styles.sectionTitle}>{t('task.requiredMaterials')}</Text>
          </View>
          <View style={styles.materialsContainer}>
            {task.materialsKeys.map((materialKey, index) => (
              <View key={index} style={styles.materialTag}>
                <Text style={styles.materialText}>{t(materialKey)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Instructions Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="list" size={20} color={COLORS.green} style={{ marginRight: 8 }} />
            <Text style={styles.sectionTitle}>{t('task.instructions')}</Text>
          </View>
          {task.instructionKeys.map((instructionKey, index) => (
            <View key={index} style={styles.instructionBox}>
              <View style={styles.instructionBoxContent}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.instructionText}>{t(instructionKey)}</Text>
              </View>
              <View style={styles.iconButtonsContainer}>
                <TouchableOpacity style={[styles.iconCircleBtn, { marginBottom: 8 }]}>
                  <MaterialIcons name="volume-up" size={18} color={COLORS.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconCircleBtn}>
                  <MaterialIcons name="videocam" size={18} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Add Photo Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="photo-camera" size={20} color={COLORS.green} style={{ marginRight: 8 }} />
            <Text style={styles.sectionTitle}>{t('task.addPhoto')}</Text>
          </View>
          <TouchableOpacity style={styles.captureBtn} activeOpacity={0.8}>
            <MaterialIcons name="camera-alt" size={24} color={COLORS.white} style={{ marginRight: 8 }} />
            <Text style={styles.captureBtnText}>{t('task.capturePhoto')}</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scroll: { paddingHorizontal: 16, paddingTop: 56 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  headerTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerTitle: {
    color: COLORS.green,
    fontSize: 20,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 40,
  },

  cardOutline: {
    borderWidth: 2,
    borderRadius: 18,
    padding: 2,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  cardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  metaLeft: { flexDirection: 'row', alignItems: 'center' },
  metaRight: { flexDirection: 'row', alignItems: 'center' },
  metaText: { color: TextColors.secondary, fontWeight: '600', fontFamily: Fonts.primaryMedium, fontSize: scaleFont(13) },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  greenCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: TextColors.primary, fontSize: scaleFont(18), fontWeight: '700', flex: 1, textAlign: 'center', fontFamily: Fonts.primarySemiBold, letterSpacing: 0.3 },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomItem: { flexDirection: 'row', alignItems: 'center' },
  bottomText: { color: TextColors.secondary, fontWeight: '600', marginLeft: 6, fontFamily: Fonts.primaryMedium, fontSize: scaleFont(13) },
  squareChip: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    color: TextColors.accent,
    fontSize: scaleFont(20),
    fontWeight: '700',
    fontFamily: Fonts.primaryBold,
    letterSpacing: 0.3,
  },
  materialsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  materialTag: {
    backgroundColor: COLORS.greenSoft,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  materialText: {
    color: TextColors.accent,
    fontWeight: '600',
    fontSize: scaleFont(14),
    fontFamily: Fonts.primaryMedium,
  },
  instructionBox: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.grayBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  instructionBoxContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    marginRight: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 14,
  },
  instructionText: {
    flex: 1,
    color: TextColors.primary,
    fontSize: scaleFont(14),
    lineHeight: scaleFont(20),
    fontWeight: '500',
    fontFamily: Fonts.primary,
  },
  iconButtonsContainer: {
    flexDirection: 'column',
  },
  iconCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  captureBtnText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: scaleFont(16),
    fontFamily: Fonts.primaryMedium,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});

