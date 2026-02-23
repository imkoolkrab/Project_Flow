// Premium Gate - Paywall Enforcement Component
// Wraps premium features with subscription check

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import {
  useSubscription,
  usePricing,
  usePurchase,
  revenueCat,
} from '../services/revenuecat';

const { width, height } = Dimensions.get('window');

// ============================================================================
// TYPES
// ============================================================================

interface PremiumGateProps {
  children: React.ReactNode;
  feature: string;
  featureDescription?: string;
  fallback?: React.ReactNode;
  showPreview?: boolean;
  previewLines?: number;
}

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  feature?: string;
}

// ============================================================================
// PREMIUM FEATURES LIST
// ============================================================================

const PREMIUM_FEATURES = [
  {
    icon: 'analytics',
    title: 'AI Focus Insights',
    description: 'Deep analytics powered by machine learning',
  },
  {
    icon: 'people',
    title: 'Accountability Partners',
    description: 'Find focus buddies and stay motivated',
  },
  {
    icon: 'location',
    title: 'Focus Zones',
    description: 'Auto-start sessions based on location',
  },
  {
    icon: 'calendar',
    title: 'Smart Scheduling',
    description: 'AI-powered optimal focus time detection',
  },
  {
    icon: 'leaf',
    title: 'Mindfulness Minutes',
    description: 'Guided breathing & meditation exercises',
  },
  {
    icon: 'trophy',
    title: 'Achievement Showcase',
    description: 'Shareable badges and progress cards',
  },
  {
    icon: 'flash',
    title: 'Focus Battles',
    description: 'Compete in real-time focus challenges',
  },
  {
    icon: 'finger-print',
    title: 'Focus DNA',
    description: 'Your unique productivity fingerprint',
  },
];

// ============================================================================
// PAYWALL MODAL
// ============================================================================

export const PaywallModal: React.FC<PaywallModalProps> = ({
  visible,
  onClose,
  onSuccess,
  feature,
}) => {
  const { pricing, packages, loading: pricingLoading } = usePricing();
  const { purchase, restore, purchasing, error } = usePurchase();
  const [selectedPlan, setSelectedPlan] = useState<'yearly' | 'monthly' | 'lifetime'>('yearly');
  const slideAnim = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 9,
        useNativeDriver: true,
      }).start();
    } else {
      slideAnim.setValue(height);
    }
  }, [visible]);

  const handlePurchase = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await purchase(selectedPlan);

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSuccess?.();
      onClose();
    }
  };

  const handleRestore = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await restore();

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSuccess?.();
      onClose();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <BlurView intensity={30} style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.paywallContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <LinearGradient
            colors={['#1E1B4B', '#0F172A']}
            style={styles.paywallContent}
          >
            {/* Close button */}
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Header */}
              <View style={styles.paywallHeader}>
                <LinearGradient
                  colors={['#6366F1', '#E8863A']}
                  style={styles.premiumBadge}
                >
                  <Ionicons name="diamond" size={32} color="#fff" />
                </LinearGradient>
                <Text style={styles.paywallTitle}>Unlock Flow Premium</Text>
                <Text style={styles.paywallSubtitle}>
                  {feature
                    ? `Get access to ${feature} and all premium features`
                    : 'Unlock your full focus potential'}
                </Text>
              </View>

              {/* Features list */}
              <View style={styles.featuresList}>
                {PREMIUM_FEATURES.slice(0, 4).map((item, index) => (
                  <View key={index} style={styles.featureItem}>
                    <View style={styles.featureIcon}>
                      <Ionicons name={item.icon as any} size={20} color="#E8863A" />
                    </View>
                    <View style={styles.featureText}>
                      <Text style={styles.featureTitle}>{item.title}</Text>
                      <Text style={styles.featureDesc}>{item.description}</Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Pricing options */}
              {pricingLoading ? (
                <ActivityIndicator color="#E8863A" style={{ marginVertical: 24 }} />
              ) : (
                <View style={styles.pricingOptions}>
                  {/* Yearly - Recommended */}
                  <TouchableOpacity
                    style={[
                      styles.pricingOption,
                      selectedPlan === 'yearly' && styles.pricingOptionSelected,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedPlan('yearly');
                    }}
                  >
                    <View style={styles.savingsBadge}>
                      <Text style={styles.savingsText}>
                        SAVE {pricing?.yearlySavings || '58%'}
                      </Text>
                    </View>
                    <View style={styles.pricingInfo}>
                      <Text style={styles.pricingName}>Yearly</Text>
                      <Text style={styles.pricingPrice}>
                        {pricing?.yearlyPrice || '$99.99'}/year
                      </Text>
                      <Text style={styles.pricingBreakdown}>
                        Just $8.33/month
                      </Text>
                    </View>
                    <View style={[
                      styles.radioButton,
                      selectedPlan === 'yearly' && styles.radioButtonSelected,
                    ]}>
                      {selectedPlan === 'yearly' && (
                        <View style={styles.radioButtonInner} />
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Monthly */}
                  <TouchableOpacity
                    style={[
                      styles.pricingOption,
                      selectedPlan === 'monthly' && styles.pricingOptionSelected,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedPlan('monthly');
                    }}
                  >
                    <View style={styles.pricingInfo}>
                      <Text style={styles.pricingName}>Monthly</Text>
                      <Text style={styles.pricingPrice}>
                        {pricing?.monthlyPrice || '$9.99'}/month
                      </Text>
                    </View>
                    <View style={[
                      styles.radioButton,
                      selectedPlan === 'monthly' && styles.radioButtonSelected,
                    ]}>
                      {selectedPlan === 'monthly' && (
                        <View style={styles.radioButtonInner} />
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Lifetime */}
                  <TouchableOpacity
                    style={[
                      styles.pricingOption,
                      selectedPlan === 'lifetime' && styles.pricingOptionSelected,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedPlan('lifetime');
                    }}
                  >
                    <View style={[styles.savingsBadge, { backgroundColor: '#10B981' }]}>
                      <Text style={styles.savingsText}>BEST VALUE</Text>
                    </View>
                    <View style={styles.pricingInfo}>
                      <Text style={styles.pricingName}>Lifetime</Text>
                      <Text style={styles.pricingPrice}>
                        {pricing?.lifetimePrice || '$199.99'}
                      </Text>
                      <Text style={styles.pricingBreakdown}>
                        One-time payment
                      </Text>
                    </View>
                    <View style={[
                      styles.radioButton,
                      selectedPlan === 'lifetime' && styles.radioButtonSelected,
                    ]}>
                      {selectedPlan === 'lifetime' && (
                        <View style={styles.radioButtonInner} />
                      )}
                    </View>
                  </TouchableOpacity>
                </View>
              )}

              {/* Error message */}
              {error && (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={20} color="#EF4444" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              {/* Purchase button */}
              <TouchableOpacity
                style={styles.purchaseButton}
                onPress={handlePurchase}
                disabled={purchasing}
              >
                <LinearGradient
                  colors={['#6366F1', '#E8863A']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.purchaseButtonGradient}
                >
                  {purchasing ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Text style={styles.purchaseButtonText}>
                        {selectedPlan === 'yearly' && 'Start 7-Day Free Trial'}
                        {selectedPlan === 'monthly' && 'Subscribe Now'}
                        {selectedPlan === 'lifetime' && 'Get Lifetime Access'}
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Trial info */}
              {selectedPlan === 'yearly' && (
                <Text style={styles.trialInfo}>
                  7-day free trial, then {pricing?.yearlyPrice || '$99.99'}/year.
                  Cancel anytime.
                </Text>
              )}

              {/* Restore purchases */}
              <TouchableOpacity
                style={styles.restoreButton}
                onPress={handleRestore}
                disabled={purchasing}
              >
                <Text style={styles.restoreText}>Restore Purchases</Text>
              </TouchableOpacity>

              {/* Legal */}
              <Text style={styles.legalText}>
                Payment will be charged to your App Store account. Subscription
                automatically renews unless cancelled at least 24 hours before
                the end of the current period.
              </Text>
            </ScrollView>
          </LinearGradient>
        </Animated.View>
      </BlurView>
    </Modal>
  );
};

// ============================================================================
// PREMIUM GATE COMPONENT
// ============================================================================

export const PremiumGate: React.FC<PremiumGateProps> = ({
  children,
  feature,
  featureDescription,
  fallback,
  showPreview = false,
  previewLines = 3,
}) => {
  const { isPremium, loading } = useSubscription();
  const [showPaywall, setShowPaywall] = useState(false);

  // Show children if premium or loading
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#E8863A" />
      </View>
    );
  }

  if (isPremium) {
    return <>{children}</>;
  }

  // Show custom fallback if provided
  if (fallback) {
    return <>{fallback}</>;
  }

  // Default locked state
  return (
    <>
      <TouchableOpacity
        style={styles.lockedContainer}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setShowPaywall(true);
        }}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
          style={styles.lockedGradient}
        >
          {/* Preview content with blur */}
          {showPreview && (
            <View style={styles.previewContainer}>
              <BlurView intensity={10} style={styles.previewBlur}>
                {children}
              </BlurView>
            </View>
          )}

          {/* Lock overlay */}
          <View style={styles.lockOverlay}>
            <View style={styles.lockIcon}>
              <Ionicons name="lock-closed" size={24} color="#E8863A" />
            </View>
            <Text style={styles.lockTitle}>Premium Feature</Text>
            <Text style={styles.lockFeature}>{feature}</Text>
            {featureDescription && (
              <Text style={styles.lockDescription}>{featureDescription}</Text>
            )}
            <View style={styles.unlockButton}>
              <LinearGradient
                colors={['#6366F1', '#E8863A']}
                style={styles.unlockButtonGradient}
              >
                <Ionicons name="diamond" size={16} color="#fff" />
                <Text style={styles.unlockButtonText}>Unlock</Text>
              </LinearGradient>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>

      <PaywallModal
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
        feature={feature}
      />
    </>
  );
};

// ============================================================================
// PREMIUM BADGE
// ============================================================================

export const PremiumBadge: React.FC<{ size?: 'small' | 'medium' | 'large' }> = ({
  size = 'medium',
}) => {
  const sizes = {
    small: { container: 20, icon: 12, fontSize: 10 },
    medium: { container: 28, icon: 16, fontSize: 12 },
    large: { container: 36, icon: 20, fontSize: 14 },
  };

  const s = sizes[size];

  return (
    <LinearGradient
      colors={['#6366F1', '#E8863A']}
      style={[styles.premiumBadgeSmall, { width: s.container, height: s.container, borderRadius: s.container / 2 }]}
    >
      <Ionicons name="diamond" size={s.icon} color="#fff" />
    </LinearGradient>
  );
};

// ============================================================================
// UPGRADE PROMPT
// ============================================================================

export const UpgradePrompt: React.FC<{
  title?: string;
  description?: string;
  onUpgrade?: () => void;
}> = ({
  title = 'Unlock Premium',
  description = 'Get access to all features',
  onUpgrade,
}) => {
  const [showPaywall, setShowPaywall] = useState(false);

  return (
    <>
      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setShowPaywall(true);
          onUpgrade?.();
        }}
      >
        <LinearGradient
          colors={['rgba(99, 102, 241, 0.2)', 'rgba(139, 92, 246, 0.1)']}
          style={styles.upgradePrompt}
        >
          <View style={styles.upgradeIcon}>
            <Ionicons name="diamond" size={24} color="#E8863A" />
          </View>
          <View style={styles.upgradeContent}>
            <Text style={styles.upgradeTitle}>{title}</Text>
            <Text style={styles.upgradeDescription}>{description}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.5)" />
        </LinearGradient>
      </TouchableOpacity>

      <PaywallModal
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
      />
    </>
  );
};

// ============================================================================
// FEATURE COMPARISON
// ============================================================================

export const FeatureComparison: React.FC = () => {
  const freeFeatures = [
    'Basic timer',
    '3 focus modes',
    'Daily stats',
    '5 ambient sounds',
  ];

  const premiumFeatures = [
    'Unlimited everything',
    'AI Focus Insights',
    'Focus DNA analysis',
    'Smart Scheduling',
    'Focus Zones',
    'Accountability Partners',
    'Focus Battles',
    'Mindfulness Minutes',
    'Achievement Showcase',
    'Weekly Digest',
    'Priority support',
  ];

  return (
    <View style={styles.comparisonContainer}>
      <View style={styles.comparisonColumn}>
        <Text style={styles.comparisonHeader}>Free</Text>
        {freeFeatures.map((feature, i) => (
          <View key={i} style={styles.comparisonItem}>
            <Ionicons name="checkmark" size={16} color="#6B7280" />
            <Text style={styles.comparisonText}>{feature}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.comparisonColumn, styles.premiumColumn]}>
        <LinearGradient
          colors={['#6366F1', '#E8863A']}
          style={styles.premiumHeader}
        >
          <Text style={styles.premiumHeaderText}>Premium</Text>
        </LinearGradient>
        {premiumFeatures.map((feature, i) => (
          <View key={i} style={styles.comparisonItem}>
            <Ionicons name="checkmark-circle" size={16} color="#E8863A" />
            <Text style={[styles.comparisonText, styles.premiumText]}>{feature}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  paywallContainer: {
    maxHeight: height * 0.9,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  paywallContent: {
    padding: 24,
    paddingBottom: 40,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Header
  paywallHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 16,
  },
  premiumBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  paywallTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  paywallSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    maxWidth: 280,
  },

  // Features
  featuresList: {
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  featureDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },

  // Pricing
  pricingOptions: {
    gap: 12,
    marginBottom: 24,
  },
  pricingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  pricingOptionSelected: {
    borderColor: '#E8863A',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  savingsBadge: {
    position: 'absolute',
    top: -10,
    left: 16,
    backgroundColor: '#F59E0B',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  savingsText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  pricingInfo: {
    flex: 1,
  },
  pricingName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  pricingPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 2,
  },
  pricingBreakdown: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: '#E8863A',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E8863A',
  },

  // Error
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    flex: 1,
  },

  // Purchase button
  purchaseButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  purchaseButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  purchaseButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  trialInfo: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    marginBottom: 16,
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 16,
  },
  restoreText: {
    fontSize: 15,
    color: '#E8863A',
  },
  legalText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    lineHeight: 16,
  },

  // Locked container
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  lockedContainer: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  lockedGradient: {
    minHeight: 160,
    position: 'relative',
  },
  previewContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  previewBlur: {
    flex: 1,
  },
  lockOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  lockIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  lockTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  lockFeature: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  lockDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginBottom: 16,
  },
  unlockButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  unlockButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  unlockButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },

  // Premium badge small
  premiumBadgeSmall: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Upgrade prompt
  upgradePrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
  },
  upgradeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradeContent: {
    flex: 1,
  },
  upgradeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  upgradeDescription: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },

  // Comparison
  comparisonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  comparisonColumn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
  },
  premiumColumn: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  comparisonHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 16,
    textAlign: 'center',
  },
  premiumHeader: {
    marginHorizontal: -16,
    marginTop: -16,
    marginBottom: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  premiumHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  comparisonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  comparisonText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  premiumText: {
    color: '#fff',
  },
});

export default PremiumGate;
