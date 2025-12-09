import React from 'react';
import { Pressable, Text, StyleSheet, View, StyleProp, ViewStyle } from 'react-native';

type Props = {
  title: string;
  icon?: string; // emoji
  onPress: () => void;
  backgroundColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
};

export default function PillButton({ title, icon, onPress, backgroundColor = '#D1FAE5', textColor = '#065F46', style }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, { backgroundColor, opacity: pressed ? 0.9 : 1 }, style]}>
      <View style={styles.row}>
        {icon ? (
          <View style={[styles.iconChip, { backgroundColor: 'rgba(0,0,0,0.05)' }]}> 
            <Text style={[styles.icon, { color: textColor }]}>{icon}</Text>
          </View>
        ) : null}
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconChip: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  icon: {
    fontSize: 16,
  },
  title: {
    fontWeight: '700',
  },
});


