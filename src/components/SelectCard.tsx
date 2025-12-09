import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle, StyleProp } from 'react-native';

type Props = {
  title: string;
  subtitle?: string;
  color?: string;
  icon?: string; // emoji fallback
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: 'filled' | 'outline';
};

export default function SelectCard({ title, subtitle, color = '#10B981', icon = '👤', onPress, style, variant = 'outline' }: Props) {
  const filled = variant === 'filled';
  const background = filled ? color : 'white';
  const borderColor = filled ? color : color;
  const titleColor = filled ? 'white' : color;
  const subtitleColor = filled ? 'white' : '#6B7280';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderColor, backgroundColor: background, opacity: pressed ? 0.92 : 1 },
        style,
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: filled ? 'rgba(255,255,255,0.15)' : `${color}22` }]}> 
        <Text style={[styles.icon, { color: filled ? 'white' : color }]}>{icon}</Text>
      </View>
      <Text style={[styles.title, { color: titleColor, textAlign: 'center' }]}>{title}</Text>
      {subtitle ? <Text style={[styles.subtitle, { color: subtitleColor, textAlign: 'center' }]}>{subtitle}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  icon: {
    fontSize: 20,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6B7280',
    marginTop: 4,
    fontSize: 12,
  },
});


