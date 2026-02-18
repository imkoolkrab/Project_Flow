import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND, SHADOWS } from '../constants/theme';
import { featureGating, SubscriptionTier, UpgradeTrigger } from '../services/featureGating';
import { productAnalytics } from '../services/productAnalytics';

interface PaywallScreenProps {
  visible: boolean;
  trigger: UpgradeTrigger;
  onClose: () => void;
  onSubscribe?: (tier: SubscriptionTier) => void;
}

const FEATURES = [
  {
    icon: 'infinite' as const,
    title: 'Unlimited Sessions',
    description: 'Focus as much as you want, every day',
    tiers: ['premium', 'premium_plus'],
  },
  {
    icon: 'time' as const,
    title: 'All Timer Modes',
    description: 'Pomodoro, Deep Work, Custom durations',
    tiers: ['premium', 'premium_plus'],
  },
  {
    icon: 'stats-chart' as const,
    title: 'Advanced Analytics',
    description: '90-day history & detailed insights',
    tiers: ['premium', 'premium_plus'],
  },
  {
    icon: 'cloud-upload' as const,
    title: 'Cloud Sync',
    description: 'Access your data across all devices',
    tiers: ['premium', 'premium_plus'],
  },
  {
    icon: 'sparkles' as const,
    title: 'AI Focus Coach',
    description: 'Personalized recommendations & scheduling',
    tiers: ['premium_plus'],
  },
  {
    icon: 'heart' as const,
    title: 'Wellness Tracking',
    description: 'Meditation, breathing exercises, yoga',
    tiers: ['premium_plus'],
  },
  {
    icon: 'people' as const,
    title: 'Team Features',
    description: 'Accountability partners & focus rooms',
    tiers: ['premium_plus'],
  },
];

const SUBSCRIPTION_OPTIONS = [
  {
    tier: SubscriptionTier.PREMIUM,
    name: 'Premium',
    price: '$4.99',
    period: '/month',
    description: 'Perfect for focused individuals',
    badge: 'POPULAR',
    color: BRAND.pink,
    features: ['Unlimited sessions', 'All timer modes', 'Advanced analytics', 'Cloud sync'],
  },
  {
    tier: SubscriptionTier.PREMIUM_PLUS,
    name: 'Premium+',
    price: '$9.99',
    period: '/month',
    description: 'For peak performers',
    badge: 'BEST VALUE',
    color: BRAND.blue,
    features: ['Everything in Premium', 'AI Focus Coach', 'Wellness tracking', 'Team features'],
  },
];

export function PaywallScreen({ visible, trigger, onClose, onSubscribe }: PaywallScreenProps) {
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(SubscriptionTier.PREMIUM);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      productAnalytics.trackPaywallViewed(trigger, selectedTier);
    }
  }, [visible, trigger]);

  const handleSubscribe = async () => {
    setLoading(true);

    try {
      // Track trial start
      await productAnalytics.trackTrialStarted(selectedTier, 7);

      // Start trial (in real app, this would go through payment provider)
      await featureGating.startTrial(selectedTier, 7);

      // Notify parent
      onSubscribe?.(selectedTier);

      // Close paywall
      onClose();
    } catch (error) {
      console.error('Trial start failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    productAnalytics.track('paywall_dismissed', { trigger });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <View style={styles.iconCircle}>
              <LinearGradient
                colors={[BRAND.pink, BRAND.blue]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconGradient}
              >
                <Ionicons name="rocket" size={40} color="#FFFFFF" />
              </LinearGradient>
            </View>
            <Text style={styles.heroTitle}>Unlock Your Full Potential</Text>
            <Text style={styles.heroSubtitle}>
              Join 10,000+ users who achieve more with Flow
            </Text>
          </View>

          {/* Subscription Options */}
          <View style={styles.optionsSection}>
            {SUBSCRIPTION_OPTIONS.map((option) => {
              const isSelected = selectedTier === option.tier;
              return (
                <TouchableOpacity
                  key={option.tier}
                  style={[
                    styles.optionCard,
                    isSelected && { borderColor: option.color, borderWidth: 2 },
                  ]}
                  onPress={() => setSelectedTier(option.tier)}
                  activeOpacity={0.7}
                >
                  {/* Badge */}
                  {option.badge && (
                    <View style={[styles.badge, { backgroundColor: option.color }]}>
                      <Text style={styles.badgeText}>{option.badge}</Text>
                    </View>
                  )}

                  {/* Header */}
                  <View style={styles.optionHeader}>
                    <Text style={styles.optionName}>{option.name}</Text>
                    <View style={styles.priceRow}>
                      <Text style={styles.price}>{option.price}</Text>
                      <Text style={styles.period}>{option.period}</Text>
                    </View>
                  </View>

                  {/* Description */}
                  <Text style={styles.optionDescription}>{option.description}</Text>

                  {/* Features */}
                  <View style={styles.featuresList}>
                    {option.features.map((feature, index) => (
                      <View key={index} style={styles.featureItem}>
                        <Ionicons name="checkmark-circle" size={20} color={option.color} />
                        <Text style={styles.featureText}>{feature}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Selection Indicator */}
                  {isSelected && (
                    <View style={[styles.selectedIndicator, { backgroundColor: option.color }]}>
                      <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* All Features */}
          <View style={styles.allFeaturesSection}>
            <Text style={styles.sectionTitle}>Everything You Get</Text>
            {FEATURES.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Ionicons name={feature.icon} size={24} color={BRAND.pink} />
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Social Proof */}
          <View style={styles.socialProof}>
            <View style={styles.proofItem}>
              <Text style={styles.proofNumber}>10K+</Text>
              <Text style={styles.proofLabel}>Active Users</Text>
            </View>
            <View style={styles.proofDivider} />
            <View style={styles.proofItem}>
              <Text style={styles.proofNumber}>4.9★</Text>
              <Text style={styles.proofLabel}>App Store</Text>
            </View>
            <View style={styles.proofDivider} />
            <View style={styles.proofItem}>
              <Text style={styles.proofNumber}>50M</Text>
              <Text style={styles.proofLabel}>Minutes Focused</Text>
            </View>
          </View>

          {/* Fine Print */}
          <Text style={styles.finePrint}>
            Start your 7-day free trial. Cancel anytime. No commitment required.
          </Text>
        </ScrollView>

        {/* CTA Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.ctaButton,
              loading && styles.ctaButtonDisabled,
            ]}
            onPress={handleSubscribe}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[BRAND.pink, BRAND.blue]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>
                {loading ? 'Starting Trial...' : 'Start 7-Day Free Trial'}
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
          <Text style={styles.footerSubtext}>
            Then {selectedTier === SubscriptionTier.PREMIUM ? '$4.99' : '$9.99'}/month
          </Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  scrollView: {
    flex: 1,
  },

  // Hero Section
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: SPACING.lg,
    ...SHADOWS.lg,
  },
  iconGradient: {
    flex: 1,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  heroSubtitle: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Subscription Options
  optionsSection: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  optionCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.md,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: SPACING.lg,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    ...SHADOWS.sm,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  optionHeader: {
    marginBottom: SPACING.sm,
  },
  optionName: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  period: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  optionDescription: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  featuresList: {
    gap: SPACING.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  featureText: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textPrimary,
    flex: 1,
  },
  selectedIndicator: {
    position: 'absolute',
    top: SPACING.lg,
    right: SPACING.lg,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },

  // All Features
  allFeaturesSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
    backgroundColor: COLORS.card,
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  featureRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.tintLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },

  // Social Proof
  socialProof: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  proofItem: {
    alignItems: 'center',
  },
  proofNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: BRAND.pink,
    marginBottom: 4,
  },
  proofLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
  },
  proofDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },

  // Fine Print
  finePrint: {
    fontSize: FONT_SIZES.caption2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.xl,
    lineHeight: 18,
  },

  // Footer CTA
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  ctaButton: {
    borderRadius: RADIUS.button,
    overflow: 'hidden',
    ...SHADOWS.lg,
    marginBottom: SPACING.sm,
  },
  ctaButtonDisabled: {
    opacity: 0.6,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    gap: SPACING.sm,
  },
  ctaText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  footerSubtext: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
