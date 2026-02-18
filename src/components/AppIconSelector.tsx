/**
 * App Icon Selector Component
 * Beautiful UI for selecting alternate app icons
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND, SHADOWS } from '../constants/theme';
import {
  AppIconManager,
  type AppIcon,
  ICON_CATEGORIES,
} from '../services/appIconManager';
import { haptics } from '../services/hapticOrchestrator';

interface AppIconSelectorProps {
  isPremium?: boolean;
  onPremiumRequired?: () => void;
}

export function AppIconSelector({ isPremium = false, onPremiumRequired }: AppIconSelectorProps) {
  const [selectedIcon, setSelectedIcon] = useState<string>('default');
  const [selectedCategory, setSelectedCategory] = useState<string>('classic');

  useEffect(() => {
    loadCurrentIcon();
  }, []);

  const loadCurrentIcon = async () => {
    const current = await AppIconManager.getCurrent();
    setSelectedIcon(current);
  };

  const handleIconSelect = async (icon: AppIcon) => {
    // Check premium requirement
    if (icon.isPremium && !isPremium) {
      haptics.warning();
      if (onPremiumRequired) {
        onPremiumRequired();
      } else {
        Alert.alert(
          'Premium Feature',
          'This icon is available for Flow Pro users. Upgrade to unlock all premium icons!',
          [
            { text: 'Maybe Later', style: 'cancel' },
            { text: 'Upgrade', style: 'default' },
          ]
        );
      }
      return;
    }

    // iOS only feature
    if (!AppIconManager.isSupported()) {
      haptics.warning();
      Alert.alert(
        'Not Available',
        'Alternate app icons are only available on iOS.',
        [{ text: 'OK' }]
      );
      return;
    }

    haptics.success();
    const success = await AppIconManager.setIcon(icon.id);

    if (success) {
      setSelectedIcon(icon.id);
      Alert.alert(
        'Icon Changed! ✨',
        `Your app icon has been changed to "${icon.name}". Check your home screen!`,
        [{ text: 'Great!' }]
      );
    } else {
      Alert.alert(
        'Oops',
        'Could not change the app icon. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const categories = Object.keys(ICON_CATEGORIES);
  const iconsInCategory = AppIconManager.getByCategory(selectedCategory);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Icon</Text>
        <Text style={styles.subtitle}>
          Personalize your home screen with alternate app icons
        </Text>
      </View>

      {/* Platform Warning */}
      {Platform.OS !== 'ios' && (
        <View style={styles.warningBanner}>
          <Ionicons name="information-circle" size={20} color={BRAND.blue} />
          <Text style={styles.warningText}>
            Alternate icons are only available on iOS. You can preview them here!
          </Text>
        </View>
      )}

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
        contentContainerStyle={styles.categories}
      >
        {categories.map((category) => {
          const isSelected = category === selectedCategory;
          const categoryInfo = ICON_CATEGORIES[category as keyof typeof ICON_CATEGORIES];

          return (
            <TouchableOpacity
              key={category}
              style={[styles.categoryTab, isSelected && styles.categoryTabActive]}
              onPress={() => {
                haptics.selection();
                setSelectedCategory(category);
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.categoryText, isSelected && styles.categoryTextActive]}>
                {categoryInfo.title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Category Description */}
      <Text style={styles.categoryDescription}>
        {ICON_CATEGORIES[selectedCategory as keyof typeof ICON_CATEGORIES].description}
      </Text>

      {/* Icon Grid */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.iconGrid}
        showsVerticalScrollIndicator={false}
      >
        {iconsInCategory.map((icon) => {
          const isSelected = icon.id === selectedIcon;
          const isLocked = icon.isPremium && !isPremium;

          return (
            <TouchableOpacity
              key={icon.id}
              style={[styles.iconCard, isSelected && styles.iconCardSelected]}
              onPress={() => handleIconSelect(icon)}
              activeOpacity={0.8}
            >
              {/* Icon Preview */}
              <View style={styles.iconPreview}>
                {/* Placeholder gradient - replace with actual icon */}
                <LinearGradient
                  colors={icon.colors}
                  style={styles.iconGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="infinite" size={40} color="rgba(255,255,255,0.9)" />
                </LinearGradient>

                {/* Selected Badge */}
                {isSelected && (
                  <View style={styles.selectedBadge}>
                    <Ionicons name="checkmark-circle" size={24} color={BRAND.blue} />
                  </View>
                )}

                {/* Premium Lock */}
                {isLocked && (
                  <View style={styles.lockOverlay}>
                    <View style={styles.lockBadge}>
                      <Ionicons name="lock-closed" size={16} color="#FFFFFF" />
                    </View>
                  </View>
                )}
              </View>

              {/* Icon Name */}
              <Text style={styles.iconName} numberOfLines={1}>
                {icon.name}
              </Text>

              {/* Premium Badge */}
              {icon.isPremium && !isLocked && (
                <View style={styles.premiumBadge}>
                  <Text style={styles.premiumBadgeText}>PRO</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Info Footer */}
      <View style={styles.footer}>
        <Ionicons name="information-circle-outline" size={16} color={COLORS.textTertiary} />
        <Text style={styles.footerText}>
          Changes take effect immediately on your home screen
        </Text>
      </View>
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  title: {
    fontSize: FONT_SIZES.largeTitle,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },

  subtitle: {
    fontSize: FONT_SIZES.callout,
    color: COLORS.textSecondary,
    lineHeight: FONT_SIZES.callout * 1.4,
  },

  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tintLight,
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
  },

  warningText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: BRAND.blue,
    fontWeight: '500',
  },

  // Categories
  categoriesScroll: {
    flexGrow: 0,
  },

  categories: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },

  categoryTab: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
  },

  categoryTabActive: {
    backgroundColor: BRAND.blue,
  },

  categoryText: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  categoryTextActive: {
    color: '#FFFFFF',
  },

  categoryDescription: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textTertiary,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },

  // Icon Grid
  scrollView: {
    flex: 1,
  },

  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  iconCard: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOWS.sm,
  },

  iconCardSelected: {
    borderColor: BRAND.blue,
    backgroundColor: COLORS.tintLight,
  },

  iconPreview: {
    width: '100%',
    aspectRatio: 1,
    marginBottom: SPACING.xs,
    position: 'relative',
  },

  iconGradient: {
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.md,
  },

  selectedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    ...SHADOWS.md,
  },

  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },

  lockBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconName: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },

  premiumBadge: {
    marginTop: SPACING.xxs,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    backgroundColor: BRAND.blue,
    borderRadius: RADIUS.xs,
  },

  premiumBadgeText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // Footer
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },

  footerText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
  },
});
