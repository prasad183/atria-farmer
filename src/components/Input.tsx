import React from 'react';
import { View, TextInput, StyleSheet, TextInputProps, Text } from 'react-native';

type Props = TextInputProps & {
  leftIcon?: string; // emoji or character fallback for icons
  label?: string;
  iconColor?: string;
  iconBackgroundColor?: string;
  useChip?: boolean;
};

export default function Input({ leftIcon, label, style, iconColor = '#059669', iconBackgroundColor = '#E8F5F0', useChip = false, ...rest }: Props) {
  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.field}>
        {leftIcon ? (
          useChip ? (
            <View style={[styles.iconWrap, { backgroundColor: iconBackgroundColor }]}> 
              <Text style={[styles.icon, { color: iconColor }]}>{leftIcon}</Text>
            </View>
          ) : (
            <Text style={[styles.icon, { color: iconColor, marginRight: 10 }]}>{leftIcon}</Text>
          )
        ) : null}
        <TextInput
          placeholderTextColor="#9CA3AF"
          style={[styles.input, style]}
          {...rest}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    color: '#065F46',
    marginBottom: 6,
    fontWeight: '600',
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    height: 56,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  icon: {
    fontSize: 18,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
});


