import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';
import { Fonts, TextColors, scaleFont } from '../theme/typography';

const COLORS = {
  bgTop: '#DFF5E3',
  bgBottom: '#E9F8ED',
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

const SEGMENTS = ['All Tasks', 'Completed', 'Pending'] as const;

type Segment = typeof SEGMENTS[number];
type TaskStatus = 'completed' | 'pending';

type TaskItem = {
  id: string;
  status: TaskStatus;
  outlineColor: string;
  iconName: string;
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

export default function TaskScreen() {
  const { t } = useLanguage();
  const [active, setActive] = useState<Segment>('All Tasks');
  const navigation = useNavigation<any>();

  const dateLabel = useMemo(() => t('task.dateLabel'), [t]);

  const tasks = useMemo<TaskItem[]>(
    () => [
      {
        id: 'spray',
        status: 'completed',
        outlineColor: COLORS.red,
        iconName: 'spray-bottle',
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
      },
      {
        id: 'water',
        status: 'pending',
        outlineColor: COLORS.orange,
        iconName: 'water',
        iconBg: COLORS.orange,
        titleKey: 'task.water',
        time: '02:00 PM',
        durationMinutes: 45,
        block: '3',
        plot: 'B',
        statusIconName: 'schedule',
        statusIconColor: COLORS.orange,
        materialsKeys: [
          'task.material.waterHose',
          'task.material.sprinkler',
          'task.material.waterTimer',
        ],
        instructionKeys: [
          'task.instruction.checkMoisture',
          'task.instruction.waterBase',
          'task.instruction.waterTiming',
          'task.instruction.ensureDistribution',
          'task.instruction.monitorDrainage',
        ],
      },
    ],
    []
  );

  const filteredTasks = useMemo(() => {
    if (active === 'Completed') {
      return tasks.filter((task) => task.status === 'completed');
    }
    if (active === 'Pending') {
      return tasks.filter((task) => task.status === 'pending');
    }
    return tasks;
  }, [active, tasks]);

  return (
    <LinearGradient colors={[COLORS.bgTop, COLORS.bgBottom]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        {/* Date chip */}
        <View style={styles.dateChip}>
          <MaterialIcons name="calendar-today" size={18} color={COLORS.green} style={{ marginRight: 8 }} />
          <Text style={styles.dateText}>{dateLabel}</Text>
          <View style={styles.dateRightPill}>
            <MaterialIcons name="keyboard-arrow-down" size={18} color={COLORS.green} />
          </View>
        </View>

        {/* Segmented controls */}
        <View style={styles.segmentRow}>
          <TouchableOpacity
            onPress={() => setActive('All Tasks')}
            activeOpacity={0.85}
            style={[styles.segmentBtn, active === 'All Tasks' ? styles.segmentActive : styles.segmentIdle]}
          >
            {active === 'All Tasks' ? (
              <View style={[styles.smallChip, { backgroundColor: COLORS.blueDeep }]}>
                <MaterialIcons name="menu" size={14} color={COLORS.white} />
              </View>
            ) : null}
            <Text
              style={[styles.segmentText, active === 'All Tasks' ? styles.segmentTextActive : styles.segmentTextIdle]}
            >
              {t('task.all')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActive('Completed')}
            activeOpacity={0.85}
            style={[styles.segmentBtn, active === 'Completed' ? styles.segmentActive : styles.segmentIdle]}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: active === 'Completed' ? COLORS.white : COLORS.green },
              ]}
            />
            <Text
              style={[styles.segmentText, active === 'Completed' ? styles.segmentTextActive : styles.segmentTextIdle]}
            >
              {t('task.completed')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActive('Pending')}
            activeOpacity={0.85}
            style={[styles.segmentBtn, active === 'Pending' ? styles.segmentActive : styles.segmentIdle]}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: active === 'Pending' ? COLORS.white : COLORS.orange },
              ]}
            />
            <Text
              style={[styles.segmentText, active === 'Pending' ? styles.segmentTextActive : styles.segmentTextIdle]}
            >
              {t('task.pending')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Task cards */}
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            t={t}
            outlineColor={task.outlineColor}
            iconName={task.iconName}
            iconBg={task.iconBg}
            titleKey={task.titleKey}
            time={task.time}
            durationMinutes={task.durationMinutes}
            block={task.block}
            plot={task.plot}
            statusIconName={task.statusIconName}
            statusIconColor={task.statusIconColor}
            onPress={() =>
              navigation.navigate('TaskDetail', {
                task: {
                  outlineColor: task.outlineColor,
                  iconName: task.iconName,
                  iconType: 'MaterialCommunityIcons',
                  iconBg: task.iconBg,
                  titleKey: task.titleKey,
                  time: task.time,
                  durationMinutes: task.durationMinutes,
                  block: task.block,
                  plot: task.plot,
                  statusIconName: task.statusIconName,
                  statusIconColor: task.statusIconColor,
                  materialsKeys: task.materialsKeys,
                  instructionKeys: task.instructionKeys,
                },
              })
            }
          />
        ))}

        <View style={{ height: 32 }} />
      </ScrollView>
    </LinearGradient>
  );
}

function TaskCard({
  t,
  outlineColor,
  iconName,
  iconBg,
  titleKey,
  time,
  durationMinutes,
  block,
  plot,
  statusIconName,
  statusIconColor,
  onPress,
}: {
  t: (key: string) => string;
  outlineColor: string;
  iconName: string;
  iconBg: string;
  titleKey: string;
  time: string;
  durationMinutes: number;
  block: string;
  plot: string;
  statusIconName: string;
  statusIconColor: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
      <View style={[styles.cardOutline, { borderColor: outlineColor }]}> 
        <View style={styles.card}> 
          <View style={styles.cardMetaRow}>
            <View style={styles.metaLeft}>
              <MaterialIcons name="access-time" size={16} color={COLORS.green} style={{ marginRight: 6 }} />
              <Text style={styles.metaText}>{time}</Text>
            </View>
            <View style={styles.metaRight}>
              <MaterialIcons name="timer" size={16} color={COLORS.green} style={{ marginRight: 6 }} />
              <Text style={styles.metaText}>{`${durationMinutes} ${t('task.minutes')}`}</Text>
            </View>
          </View>

          <View style={styles.titleRow}>
            <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
              <MaterialCommunityIcons name={iconName} size={20} color={COLORS.white} />
            </View>
            <Text style={styles.title} numberOfLines={1}>{t(titleKey)}</Text>
            <View style={styles.greenCircle}>
              <MaterialIcons name="volume-up" size={18} color={COLORS.white} />
            </View>
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.bottomItem}>
              <View style={[styles.squareChip, { backgroundColor: '#ffe9cc' }]}>
                <MaterialIcons name="calendar-month" size={14} color={COLORS.orange} />
              </View>
              <Text style={styles.bottomText}>{`${t('task.block')} ${block}`}</Text>
            </View>
            <View style={styles.bottomItem}>
              <MaterialIcons name={statusIconName as any} size={18} color={statusIconColor} />
            </View>
            <View style={styles.bottomItem}>
              <View style={[styles.squareChip, { backgroundColor: '#e6f4ea' }]}>
                <MaterialIcons name="place" size={14} color={COLORS.green} />
              </View>
              <Text style={styles.bottomText}>{`${t('task.plot')} ${plot}`}</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scroll: { paddingHorizontal: 16, paddingTop: 56 },

  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E3E7EA',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 14,
  },
  dateText: { color: TextColors.accent, fontWeight: '700', fontFamily: Fonts.primaryBold, fontSize: scaleFont(16), letterSpacing: 0.4 },
  dateRightPill: {
    marginLeft: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E3E7EA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  segmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  segmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E7EA',
    flex: 1,
    marginHorizontal: 4,
  },
  segmentActive: {
    backgroundColor: '#1e88e5',
    borderColor: '#1e88e5',
  },
  segmentIdle: {
    backgroundColor: '#FFFFFF',
  },
  segmentText: { fontWeight: '700', fontFamily: Fonts.primaryMedium, fontSize: scaleFont(14) },
  segmentTextActive: { color: '#ffffff' },
  segmentTextIdle: { color: TextColors.primary },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  smallChip: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  cardOutline: {
    borderWidth: 2,
    borderRadius: 18,
    padding: 2,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E3E7EA',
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
  metaText: { color: TextColors.primary, fontWeight: '600', fontFamily: Fonts.primaryMedium, fontSize: scaleFont(13) },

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
    backgroundColor: '#00994C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: TextColors.primary, fontSize: scaleFont(16), fontWeight: '700', flex: 1, textAlign: 'center', fontFamily: Fonts.primarySemiBold, letterSpacing: 0.3 },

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
});
