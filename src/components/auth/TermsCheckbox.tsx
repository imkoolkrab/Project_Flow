/**
 * TermsCheckbox — Checkbox with label + tappable link
 */

import React from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONT_SIZES, SPACING } from '../../constants/theme';

interface TermsCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  linkText: string;
  linkUrl: string;
}

const C = {
  rose: '#0D7C66',
  inputBorder: '#DDE1E8',
  white: '#FFFFFF',
  textPrimary: '#1A1D26',
};

export function TermsCheckbox({ checked, onToggle, label, linkText, linkUrl }: TermsCheckboxProps) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        onPress={onToggle}
        style={[styles.checkbox, checked && styles.checkboxChecked]}
        activeOpacity={0.7}
      >
        {checked && <Ionicons name="checkmark" size={16} color={C.white} />}
      </TouchableOpacity>
      <View style={styles.labelWrap}>
        <Text style={styles.label}>
          {label}{' '}
        </Text>
        <TouchableOpacity onPress={() => Linking.openURL(linkUrl)}>
          <Text style={styles.link}>{linkText}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: C.inputBorder,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: C.rose,
    borderColor: C.rose,
  },
  labelWrap: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  label: {
    fontSize: FONT_SIZES.subheadline,
    color: C.textPrimary,
  },
  link: {
    fontSize: FONT_SIZES.subheadline,
    color: C.rose,
    textDecorationLine: 'underline',
  },
});
