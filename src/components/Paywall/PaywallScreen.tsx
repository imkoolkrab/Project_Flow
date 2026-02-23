/**
 * Paywall Screen - Beautiful subscription paywall
 *
 * Features:
 * - Animated feature showcase
 * - Product cards with pricing
 * - Trial promotion
 * - Social proof
 * - Money-back guarantee
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../../constants/theme';
import {
  MonetizationService,
  type SubscriptionProduct,
  type SubscriptionTier,
  SUBSCRIPTION_PRODUCTS,
  FEATURE_DEFINITIONS,
  TIER_ENTITLEMENTS,
} from '../../services/monetizationService';

const { width, height } = Dimensions.get('window');

interface PaywallScreenProps {
  onClose: () => void;
  onSubscribe: (tier: SubscriptionTier) => void;
  featureToHighlight?: string;
}

const TESTIMONIALS = [
  { name: 'Sarah M.', text: 'Finally an app that actually helps me focus!', rating: 5 },
  { name: 'James K.', text: 'The focus spaces are incredible. Worth every penny.', rating: 5 },
  { name: 'Emily R.', text: 'My productivity has doubled since using Flow.', rating: 5 },
];

export function PaywallScreen({
  onClose,
  onSubscribe,
  featureToHighlight,
}: PaywallScreenProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'yearly'>('yearly');
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>('pro');
  const [isLoading, setIsLoading] = useState(false);
  const [isEligibleForTrial, setIsEligibleForTrial] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    checkTrialEligibility();
    animateIn();
  }, []);

  const checkTrialEligibility = async () => {
    const eligible = await MonetizationService.isEligibleForTrial();
    setIsEligibleForTrial(eligible);
  };

  const animateIn = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePurchase = async () => {
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const productId = `flow_${selectedTier}_${selectedPeriod}`;
    const result = await MonetizationService.purchase(productId);

    setIsLoading(false);

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSubscribe(selectedTier);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      // Show error
    }
  };

  const handleStartTrial = async () => {
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    await MonetizationService.startTrial(selectedTier);

    setIsLoading(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSubscribe(selectedTier);
  };

  const products = SUBSCRIPTION_PRODUCTS.filter(
    p => p.tier === selectedTier && (p.period === 'monthly' || p.period === 'yearly')
  );

  const selectedProduct = products.find(p => p.period === selectedPeriod);
  const features = TIER_ENTITLEMENTS[selectedTier].features;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={StyleSheet.absoluteFill}
      />

      {/* Close Button */}
      <TouchableOpacity style={styles.closeButton} onPress={onClose}>
        <Ionicons name="close" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.promoTag}>
              <Text style={styles.promoText}>Limited Time Offer</Text>
            </View>
            <Text style={styles.title}>Unlock Your Full Potential</Text>
            <Text style={styles.subtitle}>
              Join 100,000+ focused achievers
            </Text>
          </View>

          {/* Tier Selector */}
          <View style={styles.tierSelector}>
            <TouchableOpacity
              style={[
                styles.tierButton,
                selectedTier === 'pro' && styles.tierButtonSelected,
              ]}
              onPress={() => setSelectedTier('pro')}
            >
              <Text
                style={[
                  styles.tierButtonText,
                  selectedTier === 'pro' && styles.tierButtonTextSelected,
                ]}
              >
                Pro
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tierButton,
                selectedTier === 'premium' && styles.tierButtonSelected,
              ]}
              onPress={() => setSelectedTier('premium')}
            >
              <Text
                style={[
                  styles.tierButtonText,
                  selectedTier === 'premium' && styles.tierButtonTextSelected,
                ]}
              >
                Premium
              </Text>
              <View style={styles.bestValueBadge}>
                <Text style={styles.bestValueText}>Best Value</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Period Selector */}
          <View style={styles.periodSelector}>
            {products.map((product) => (
              <TouchableOpacity
                key={product.id}
                style={[
                  styles.periodCard,
                  selectedPeriod === product.period && styles.periodCardSelected,
                  product.popular && styles.periodCardPopular,
                ]}
                onPress={() => setSelectedPeriod(product.period as 'monthly' | 'yearly')}
              >
                {product.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>Most Popular</Text>
                  </View>
                )}
                <Text style={styles.periodLabel}>
                  {product.period === 'yearly' ? 'Annual' : 'Monthly'}
                </Text>
                <View style={styles.priceRow}>
                  <Text style={styles.periodPrice}>{product.price}</Text>
                  <Text style={styles.periodUnit}>
                    /{product.period === 'yearly' ? 'year' : 'month'}
                  </Text>
                </View>
                {product.savings && (
                  <View style={styles.savingsBadge}>
                    <Text style={styles.savingsText}>{product.savings}</Text>
                  </View>
                )}
                <Text style={styles.perMonthText}>
                  {product.pricePerMonth}/month
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Features List */}
          <View style={styles.featuresSection}>
            <Text style={styles.featuresTitle}>
              Everything you need to focus
            </Text>
            <View style={styles.featuresList}>
              {features.slice(0, 6).map((featureId) => {
                const feature = FEATURE_DEFINITIONS[featureId];
                if (!feature) return null;

                return (
                  <View
                    key={featureId}
                    style={[
                      styles.featureItem,
                      featureToHighlight === featureId && styles.featureItemHighlighted,
                    ]}
                  >
                    <Text style={styles.featureEmoji}>{feature.icon}</Text>
                    <View style={styles.featureText}>
                      <Text style={styles.featureName}>{feature.name}</Text>
                      <Text style={styles.featureDesc}>{feature.description}</Text>
                    </View>
                    <Ionicons name="checkmark-circle" size={24} color="#34C759" />
                  </View>
                );
              })}
            </View>
          </View>

          {/* Social Proof */}
          <View style={styles.socialProof}>
            <View style={styles.ratingContainer}>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Ionicons key={i} name="star" size={20} color="#FFD60A" />
                ))}
              </View>
              <Text style={styles.ratingText}>4.9 average rating</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.testimonialScroll}
            >
              {TESTIMONIALS.map((testimonial, index) => (
                <View key={index} style={styles.testimonialCard}>
                  <Text style={styles.testimonialText}>
                    "{testimonial.text}"
                  </Text>
                  <Text style={styles.testimonialAuthor}>
                    — {testimonial.name}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Guarantee */}
          <View style={styles.guarantee}>
            <Ionicons name="shield-checkmark" size={24} color="#34C759" />
            <Text style={styles.guaranteeText}>
              7-day money-back guarantee. No questions asked.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* CTA Section */}
      <View style={styles.ctaSection}>
        <BlurView intensity={30} tint="dark" style={styles.ctaBlur}>
          {isEligibleForTrial ? (
            <>
              <TouchableOpacity
                style={styles.trialButton}
                onPress={handleStartTrial}
                disabled={isLoading}
              >
                <LinearGradient
                  colors={['#14A38B', '#AF52DE']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.trialGradient}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Text style={styles.trialButtonText}>
                        Start 7-Day Free Trial
                      </Text>
                      <Text style={styles.trialSubtext}>
                        Then {selectedProduct?.price}/{selectedPeriod}
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
              <Text style={styles.ctaNote}>
                Cancel anytime. No credit card required for trial.
              </Text>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.purchaseButton}
                onPress={handlePurchase}
                disabled={isLoading}
              >
                <LinearGradient
                  colors={['#34C759', '#30B550']}
                  style={styles.purchaseGradient}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.purchaseButtonText}>
                      Subscribe Now - {selectedProduct?.price}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => MonetizationService.restorePurchases()}>
                <Text style={styles.restoreText}>Restore Purchases</Text>
              </TouchableOpacity>
            </>
          )}
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: SPACING.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  scrollContent: {
    paddingBottom: 200,
  },
  content: {
    paddingTop: 100,
    paddingHorizontal: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  promoTag: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  promoText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  tierSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  tierButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  tierButtonSelected: {
    backgroundColor: '#FFFFFF',
  },
  tierButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  tierButtonTextSelected: {
    color: '#1a1a2e',
  },
  bestValueBadge: {
    position: 'absolute',
    top: -8,
    right: 10,
    backgroundColor: '#E8863A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  bestValueText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  periodCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  periodCardSelected: {
    borderColor: '#14A38B',
    backgroundColor: 'rgba(20,163,139,0.15)',
  },
  periodCardPopular: {},
  popularBadge: {
    position: 'absolute',
    top: -10,
    backgroundColor: '#14A38B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  popularText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  periodLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: SPACING.xs,
    marginTop: SPACING.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  periodPrice: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  periodUnit: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.5)',
    marginLeft: 2,
  },
  savingsBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: SPACING.xs,
  },
  savingsText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  perMonthText: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xs,
  },
  featuresSection: {
    marginBottom: SPACING.xl,
  },
  featuresTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: SPACING.md,
  },
  featuresList: {},
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  featureItemHighlighted: {
    backgroundColor: 'rgba(20,163,139,0.2)',
    borderWidth: 1,
    borderColor: '#14A38B',
  },
  featureEmoji: {
    fontSize: 24,
    marginRight: SPACING.md,
  },
  featureText: {
    flex: 1,
  },
  featureName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  featureDesc: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  socialProof: {
    marginBottom: SPACING.xl,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  stars: {
    flexDirection: 'row',
    marginRight: SPACING.sm,
  },
  ratingText: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  testimonialScroll: {
    marginHorizontal: -SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  testimonialCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginRight: SPACING.md,
    width: width * 0.7,
  },
  testimonialText: {
    fontSize: FONT_SIZES.md,
    fontStyle: 'italic',
    color: '#FFFFFF',
    marginBottom: SPACING.sm,
  },
  testimonialAuthor: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.6)',
  },
  guarantee: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(52,199,89,0.1)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  guaranteeText: {
    fontSize: FONT_SIZES.sm,
    color: '#34C759',
    marginLeft: SPACING.sm,
    flex: 1,
  },
  ctaSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  ctaBlur: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: 40,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  trialButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  trialGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  trialButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  trialSubtext: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  purchaseButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  purchaseGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  purchaseButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  ctaNote: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
  restoreText: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    paddingVertical: SPACING.sm,
  },
});

export default PaywallScreen;
