/**
 * Premium Features & Paywall
 * Unlock the full Flow experience
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// ============================================
// TYPES
// ============================================

export type SubscriptionPlan = 'free' | 'monthly' | 'yearly' | 'lifetime';

export interface PremiumFeature {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'core' | 'ai' | 'social' | 'wellness' | 'analytics' | 'customization';
  tier: 'free' | 'premium';
}

export interface SubscriptionDetails {
  plan: SubscriptionPlan;
  price: number;
  originalPrice?: number;
  interval: 'month' | 'year' | 'once';
  savings?: string;
  popular?: boolean;
  features: string[];
}

// ============================================
// PREMIUM FEATURES DATA
// ============================================

export const PREMIUM_FEATURES: PremiumFeature[] = [
  // AI Features
  { id: 'ai-coach', name: 'AI Focus Coach', description: 'Personalized coaching based on your patterns', icon: '🤖', category: 'ai', tier: 'premium' },
  { id: 'ai-insights', name: 'Deep AI Insights', description: 'Advanced pattern analysis and predictions', icon: '🧠', category: 'ai', tier: 'premium' },
  { id: 'smart-schedule', name: 'Smart Scheduling', description: 'AI-optimized focus time recommendations', icon: '📅', category: 'ai', tier: 'premium' },

  // Social Features
  { id: 'focus-rooms', name: 'Focus Rooms', description: 'Virtual co-working with friends', icon: '👥', category: 'social', tier: 'premium' },
  { id: 'accountability', name: 'Accountability Partners', description: 'Daily check-ins with focus buddies', icon: '🤝', category: 'social', tier: 'premium' },
  { id: 'leaderboards', name: 'Global Leaderboards', description: 'Compete with focus enthusiasts', icon: '🏆', category: 'social', tier: 'premium' },

  // Wellness
  { id: 'meditation', name: 'Premium Meditations', description: 'Expert-guided mindfulness sessions', icon: '🧘', category: 'wellness', tier: 'premium' },
  { id: 'yoga', name: 'Yoga Flows', description: 'Movement breaks for focus recovery', icon: '🧘‍♀️', category: 'wellness', tier: 'premium' },
  { id: 'breathing', name: 'Advanced Breathing', description: '12 scientifically-backed techniques', icon: '💨', category: 'wellness', tier: 'premium' },
  { id: 'soundscapes', name: 'Premium Soundscapes', description: 'Binaural beats and focus music', icon: '🎵', category: 'wellness', tier: 'premium' },

  // Analytics
  { id: 'analytics', name: 'Advanced Analytics', description: 'Deep productivity insights', icon: '📊', category: 'analytics', tier: 'premium' },
  { id: 'export', name: 'Data Export', description: 'Export your focus history', icon: '📤', category: 'analytics', tier: 'premium' },
  { id: 'weekly-reports', name: 'Weekly Reports', description: 'Detailed productivity summaries', icon: '📋', category: 'analytics', tier: 'premium' },

  // Customization
  { id: 'themes', name: 'Premium Themes', description: '10+ beautiful app themes', icon: '🎨', category: 'customization', tier: 'premium' },
  { id: 'visual-effects', name: 'Visual Effects', description: 'Aurora, particles, and more', icon: '✨', category: 'customization', tier: 'premium' },
  { id: 'focus-pets', name: 'Focus Pets', description: 'Virtual companions that grow with you', icon: '🐉', category: 'customization', tier: 'premium' },

  // Core (Free)
  { id: 'timer', name: 'Focus Timer', description: 'Pomodoro and custom timers', icon: '⏱️', category: 'core', tier: 'free' },
  { id: 'stats', name: 'Basic Stats', description: 'Track your focus history', icon: '📈', category: 'core', tier: 'free' },
  { id: 'streaks', name: 'Streaks', description: 'Build consistent habits', icon: '🔥', category: 'core', tier: 'free' },
];

export const SUBSCRIPTION_PLANS: SubscriptionDetails[] = [
  {
    plan: 'monthly',
    price: 9.99,
    interval: 'month',
    features: [
      'All premium features',
      'Priority support',
      'Cancel anytime',
    ],
  },
  {
    plan: 'yearly',
    price: 59.99,
    originalPrice: 119.88,
    interval: 'year',
    savings: 'Save 50%',
    popular: true,
    features: [
      'All premium features',
      'Priority support',
      '2 months free',
      'Exclusive content',
    ],
  },
  {
    plan: 'lifetime',
    price: 149.99,
    originalPrice: 299.99,
    interval: 'once',
    savings: 'Best Value',
    features: [
      'All premium features forever',
      'All future updates',
      'VIP support',
      'Early access to new features',
      'Exclusive founder badge',
    ],
  },
];

// ============================================
// FEATURE CARD
// ============================================

interface FeatureCardProps {
  feature: PremiumFeature;
  isLocked: boolean;
  onPress?: () => void;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  feature,
  isLocked,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={[styles.featureCard, isLocked && styles.featureCardLocked]}
      onPress={onPress}
      disabled={!isLocked}
    >
      <View style={styles.featureIcon}>
        <Text style={styles.featureIconText}>{feature.icon}</Text>
      </View>
      <View style={styles.featureInfo}>
        <Text style={styles.featureName}>{feature.name}</Text>
        <Text style={styles.featureDescription}>{feature.description}</Text>
      </View>
      {isLocked ? (
        <View style={styles.lockBadge}>
          <Ionicons name="lock-closed" size={14} color="#FFD93D" />
        </View>
      ) : (
        <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
      )}
    </TouchableOpacity>
  );
};

// ============================================
// PRICING CARD
// ============================================

interface PricingCardProps {
  plan: SubscriptionDetails;
  isSelected: boolean;
  onSelect: () => void;
}

export const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  isSelected,
  onSelect,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isSelected) {
      Animated.spring(scaleAnim, {
        toValue: 1.02,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    }
  }, [isSelected]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.pricingCard,
          isSelected && styles.pricingCardSelected,
          plan.popular && styles.pricingCardPopular,
        ]}
        onPress={onSelect}
      >
        {plan.popular && (
          <View style={styles.popularBadge}>
            <Text style={styles.popularText}>MOST POPULAR</Text>
          </View>
        )}

        {plan.savings && (
          <View style={styles.savingsBadge}>
            <Text style={styles.savingsText}>{plan.savings}</Text>
          </View>
        )}

        <Text style={styles.planName}>
          {plan.plan.charAt(0).toUpperCase() + plan.plan.slice(1)}
        </Text>

        <View style={styles.priceContainer}>
          <Text style={styles.currency}>$</Text>
          <Text style={styles.price}>{Math.floor(plan.price)}</Text>
          <View style={styles.priceDetails}>
            <Text style={styles.priceCents}>
              .{((plan.price % 1) * 100).toFixed(0).padStart(2, '0')}
            </Text>
            <Text style={styles.priceInterval}>
              /{plan.interval === 'once' ? 'forever' : plan.interval}
            </Text>
          </View>
        </View>

        {plan.originalPrice && (
          <Text style={styles.originalPrice}>
            was ${plan.originalPrice.toFixed(2)}
          </Text>
        )}

        <View style={styles.planFeatures}>
          {plan.features.map((feature, i) => (
            <View key={i} style={styles.planFeatureRow}>
              <Ionicons name="checkmark" size={16} color="#4CAF50" />
              <Text style={styles.planFeatureText}>{feature}</Text>
            </View>
          ))}
        </View>

        <View style={[
          styles.selectIndicator,
          isSelected && styles.selectIndicatorActive,
        ]}>
          {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ============================================
// PAYWALL MODAL
// ============================================

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
  onSubscribe: (plan: SubscriptionPlan) => void;
  feature?: PremiumFeature;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  visible,
  onClose,
  onSubscribe,
  feature,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('yearly');
  const slideAnim = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleSubscribe = () => {
    onSubscribe(selectedPlan);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.paywallContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <LinearGradient
              colors={['#6C5CE7', '#a29bfe']}
              style={styles.paywallHeader}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.crownContainer}>
                <Text style={styles.crownEmoji}>👑</Text>
              </View>
              <Text style={styles.paywallTitle}>Unlock Flow Pro</Text>
              <Text style={styles.paywallSubtitle}>
                {feature
                  ? `Unlock ${feature.name} and all premium features`
                  : 'Supercharge your focus with premium features'}
              </Text>
            </LinearGradient>

            {/* Key Features */}
            <View style={styles.keyFeatures}>
              {['AI Focus Coach', 'Focus Pets', 'Premium Soundscapes', 'Advanced Analytics'].map((f, i) => (
                <View key={i} style={styles.keyFeature}>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  <Text style={styles.keyFeatureText}>{f}</Text>
                </View>
              ))}
            </View>

            {/* Pricing */}
            <View style={styles.pricingContainer}>
              {SUBSCRIPTION_PLANS.map((plan) => (
                <PricingCard
                  key={plan.plan}
                  plan={plan}
                  isSelected={selectedPlan === plan.plan}
                  onSelect={() => setSelectedPlan(plan.plan)}
                />
              ))}
            </View>

            {/* Subscribe Button */}
            <TouchableOpacity style={styles.subscribeButton} onPress={handleSubscribe}>
              <LinearGradient
                colors={['#6C5CE7', '#a29bfe']}
                style={styles.subscribeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.subscribeText}>Start Free Trial</Text>
                <Text style={styles.subscribeSubtext}>7 days free, then auto-renews</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Trust badges */}
            <View style={styles.trustBadges}>
              <View style={styles.trustBadge}>
                <Ionicons name="shield-checkmark" size={16} color="#4CAF50" />
                <Text style={styles.trustText}>Secure Payment</Text>
              </View>
              <View style={styles.trustBadge}>
                <Ionicons name="refresh" size={16} color="#4CAF50" />
                <Text style={styles.trustText}>Cancel Anytime</Text>
              </View>
            </View>

            {/* Restore */}
            <TouchableOpacity style={styles.restoreButton}>
              <Text style={styles.restoreText}>Restore Purchase</Text>
            </TouchableOpacity>

            <Text style={styles.legalText}>
              By subscribing, you agree to our Terms of Service and Privacy Policy.
              Payment will be charged to your Apple ID account.
            </Text>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

// ============================================
// PREMIUM STATUS WIDGET
// ============================================

interface PremiumStatusWidgetProps {
  isPremium: boolean;
  plan?: SubscriptionPlan;
  expiresAt?: Date;
  onUpgrade: () => void;
}

export const PremiumStatusWidget: React.FC<PremiumStatusWidgetProps> = ({
  isPremium,
  plan,
  expiresAt,
  onUpgrade,
}) => {
  if (!isPremium) {
    return (
      <TouchableOpacity style={styles.upgradeWidget} onPress={onUpgrade}>
        <LinearGradient
          colors={['#6C5CE7', '#a29bfe']}
          style={styles.upgradeGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.upgradeContent}>
            <Text style={styles.upgradeCrown}>👑</Text>
            <View style={styles.upgradeInfo}>
              <Text style={styles.upgradeTitle}>Upgrade to Pro</Text>
              <Text style={styles.upgradeSubtitle}>Unlock all premium features</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.premiumWidget}>
      <View style={styles.premiumHeader}>
        <View style={styles.premiumBadge}>
          <Text style={styles.premiumCrown}>👑</Text>
          <Text style={styles.premiumLabel}>PRO</Text>
        </View>
        <Text style={styles.premiumPlan}>
          {plan === 'lifetime' ? 'Lifetime' : plan === 'yearly' ? 'Annual' : 'Monthly'}
        </Text>
      </View>
      {expiresAt && plan !== 'lifetime' && (
        <Text style={styles.premiumExpires}>
          Renews on {expiresAt.toLocaleDateString()}
        </Text>
      )}
    </View>
  );
};

// ============================================
// FEATURE COMPARISON
// ============================================

interface FeatureComparisonProps {
  onUpgrade: () => void;
}

export const FeatureComparison: React.FC<FeatureComparisonProps> = ({ onUpgrade }) => {
  const categories = ['core', 'ai', 'social', 'wellness', 'analytics', 'customization'];

  const categoryNames: Record<string, string> = {
    core: 'Core Features',
    ai: 'AI & Intelligence',
    social: 'Social & Community',
    wellness: 'Wellness & Mindfulness',
    analytics: 'Analytics & Insights',
    customization: 'Customization',
  };

  return (
    <ScrollView style={styles.comparisonContainer}>
      <View style={styles.comparisonHeader}>
        <View style={styles.comparisonColumn}>
          <Text style={styles.comparisonColumnTitle}>Feature</Text>
        </View>
        <View style={styles.comparisonColumn}>
          <Text style={styles.comparisonColumnTitle}>Free</Text>
        </View>
        <View style={[styles.comparisonColumn, styles.proColumn]}>
          <Text style={styles.comparisonColumnTitlePro}>Pro</Text>
        </View>
      </View>

      {categories.map((category) => {
        const categoryFeatures = PREMIUM_FEATURES.filter(f => f.category === category);
        if (categoryFeatures.length === 0) return null;

        return (
          <View key={category} style={styles.categorySection}>
            <Text style={styles.categoryTitle}>{categoryNames[category]}</Text>
            {categoryFeatures.map((feature) => (
              <View key={feature.id} style={styles.comparisonRow}>
                <View style={styles.featureColumn}>
                  <Text style={styles.featureEmoji}>{feature.icon}</Text>
                  <Text style={styles.featureText}>{feature.name}</Text>
                </View>
                <View style={styles.checkColumn}>
                  {feature.tier === 'free' ? (
                    <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  ) : (
                    <Ionicons name="close-circle" size={20} color="#666" />
                  )}
                </View>
                <View style={[styles.checkColumn, styles.proCheckColumn]}>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                </View>
              </View>
            ))}
          </View>
        );
      })}

      <TouchableOpacity style={styles.comparisonUpgrade} onPress={onUpgrade}>
        <LinearGradient
          colors={['#6C5CE7', '#a29bfe']}
          style={styles.comparisonUpgradeGradient}
        >
          <Text style={styles.comparisonUpgradeText}>Upgrade to Pro</Text>
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  );
};

// ============================================
// OFFLINE MODE INDICATOR
// ============================================

interface OfflineModeProps {
  isOffline: boolean;
  lastSyncTime: Date;
  pendingActions: number;
  onSync: () => void;
}

export const OfflineModeIndicator: React.FC<OfflineModeProps> = ({
  isOffline,
  lastSyncTime,
  pendingActions,
  onSync,
}) => {
  if (!isOffline && pendingActions === 0) return null;

  return (
    <TouchableOpacity
      style={[styles.offlineIndicator, isOffline && styles.offlineIndicatorActive]}
      onPress={onSync}
    >
      <Ionicons
        name={isOffline ? 'cloud-offline' : 'cloud-upload'}
        size={16}
        color={isOffline ? '#FF6B35' : '#4CAF50'}
      />
      <Text style={styles.offlineText}>
        {isOffline
          ? 'Offline Mode'
          : `Syncing ${pendingActions} actions...`}
      </Text>
      {!isOffline && (
        <Animated.View style={styles.syncingDot} />
      )}
    </TouchableOpacity>
  );
};

// ============================================
// MAIN PREMIUM SCREEN
// ============================================

interface PremiumScreenProps {
  isPremium?: boolean;
  currentPlan?: SubscriptionPlan;
}

export const PremiumScreen: React.FC<PremiumScreenProps> = ({
  isPremium = false,
  currentPlan,
}) => {
  const [showPaywall, setShowPaywall] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<PremiumFeature | undefined>();

  const handleFeaturePress = (feature: PremiumFeature) => {
    if (feature.tier === 'premium' && !isPremium) {
      setSelectedFeature(feature);
      setShowPaywall(true);
    }
  };

  const handleSubscribe = (plan: SubscriptionPlan) => {
    console.log('Subscribing to:', plan);
    // Handle subscription
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenTitle}>Premium</Text>

      <PremiumStatusWidget
        isPremium={isPremium}
        plan={currentPlan}
        expiresAt={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
        onUpgrade={() => setShowPaywall(true)}
      />

      {!isPremium && (
        <>
          <View style={styles.promoSection}>
            <LinearGradient
              colors={['rgba(108, 92, 231, 0.2)', 'rgba(162, 155, 254, 0.1)']}
              style={styles.promoGradient}
            >
              <Text style={styles.promoTitle}>Unlock Your Full Potential</Text>
              <Text style={styles.promoSubtitle}>
                Join thousands of focused professionals achieving more every day
              </Text>

              <View style={styles.promoStats}>
                <View style={styles.promoStat}>
                  <Text style={styles.promoStatValue}>2.5M+</Text>
                  <Text style={styles.promoStatLabel}>Focus Hours</Text>
                </View>
                <View style={styles.promoStat}>
                  <Text style={styles.promoStatValue}>150K+</Text>
                  <Text style={styles.promoStatLabel}>Pro Users</Text>
                </View>
                <View style={styles.promoStat}>
                  <Text style={styles.promoStatValue}>4.9⭐</Text>
                  <Text style={styles.promoStatLabel}>Rating</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          <Text style={styles.sectionTitle}>What's Included</Text>
        </>
      )}

      {/* Features List */}
      <View style={styles.featuresGrid}>
        {PREMIUM_FEATURES.filter(f => f.tier === 'premium').slice(0, 9).map((feature) => (
          <FeatureCard
            key={feature.id}
            feature={feature}
            isLocked={!isPremium}
            onPress={() => handleFeaturePress(feature)}
          />
        ))}
      </View>

      {!isPremium && (
        <TouchableOpacity
          style={styles.viewAllButton}
          onPress={() => setShowPaywall(true)}
        >
          <Text style={styles.viewAllText}>View All Features</Text>
          <Ionicons name="arrow-forward" size={16} color="#6C5CE7" />
        </TouchableOpacity>
      )}

      {/* Testimonials */}
      <View style={styles.testimonials}>
        <Text style={styles.sectionTitle}>What Users Say</Text>
        {[
          { name: 'Sarah M.', role: 'Product Manager', text: 'Flow Pro transformed my productivity. The AI coach knows exactly when I need a break.', avatar: '👩‍💼' },
          { name: 'James K.', role: 'Developer', text: 'The Focus Pets feature keeps me motivated. My dragon is now level 50!', avatar: '👨‍💻' },
        ].map((testimonial, i) => (
          <View key={i} style={styles.testimonialCard}>
            <Text style={styles.testimonialText}>"{testimonial.text}"</Text>
            <View style={styles.testimonialAuthor}>
              <Text style={styles.testimonialAvatar}>{testimonial.avatar}</Text>
              <View>
                <Text style={styles.testimonialName}>{testimonial.name}</Text>
                <Text style={styles.testimonialRole}>{testimonial.role}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      <PaywallModal
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
        onSubscribe={handleSubscribe}
        feature={selectedFeature}
      />

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 16,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
    marginTop: 8,
  },
  // Feature Card
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  featureCardLocked: {
    opacity: 0.8,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureIconText: {
    fontSize: 22,
  },
  featureInfo: {
    flex: 1,
  },
  featureName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  featureDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  lockBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 217, 61, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuresGrid: {},
  // Pricing Card
  pricingCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  pricingCardSelected: {
    borderColor: '#6C5CE7',
  },
  pricingCardPopular: {
    backgroundColor: '#1f1a2e',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    alignSelf: 'center',
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  savingsBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  savingsText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  planName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  currency: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 4,
  },
  price: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  priceDetails: {
    marginLeft: 2,
    marginTop: 8,
  },
  priceCents: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  priceInterval: {
    fontSize: 12,
    color: '#888',
  },
  originalPrice: {
    fontSize: 13,
    color: '#888',
    textDecorationLine: 'line-through',
    marginBottom: 12,
  },
  planFeatures: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  planFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  planFeatureText: {
    fontSize: 13,
    color: '#ccc',
  },
  selectIndicator: {
    position: 'absolute',
    right: 16,
    top: 16,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#444',
  },
  selectIndicatorActive: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  paywallContainer: {
    backgroundColor: '#0a0a0a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.9,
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  paywallHeader: {
    padding: 32,
    paddingTop: 48,
    alignItems: 'center',
  },
  crownContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  crownEmoji: {
    fontSize: 32,
  },
  paywallTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  paywallSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  keyFeatures: {
    padding: 20,
  },
  keyFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  keyFeatureText: {
    fontSize: 15,
    color: '#fff',
  },
  pricingContainer: {
    padding: 16,
  },
  subscribeButton: {
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  subscribeGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  subscribeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  subscribeSubtext: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  trustBadges: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 20,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trustText: {
    fontSize: 12,
    color: '#888',
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  restoreText: {
    fontSize: 14,
    color: '#6C5CE7',
  },
  legalText: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
    lineHeight: 14,
  },
  // Status Widget
  upgradeWidget: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  upgradeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    justifyContent: 'space-between',
  },
  upgradeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  upgradeCrown: {
    fontSize: 28,
  },
  upgradeInfo: {},
  upgradeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  upgradeSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  premiumWidget: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#6C5CE7',
  },
  premiumHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  premiumCrown: {
    fontSize: 20,
  },
  premiumLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6C5CE7',
  },
  premiumPlan: {
    fontSize: 14,
    color: '#888',
  },
  premiumExpires: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  // Promo
  promoSection: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
  },
  promoGradient: {
    padding: 20,
  },
  promoTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  promoSubtitle: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 20,
  },
  promoStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  promoStat: {
    alignItems: 'center',
  },
  promoStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  promoStatLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 16,
  },
  viewAllText: {
    fontSize: 14,
    color: '#6C5CE7',
    fontWeight: '500',
  },
  // Testimonials
  testimonials: {
    marginTop: 8,
  },
  testimonialCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  testimonialText: {
    fontSize: 14,
    color: '#ccc',
    fontStyle: 'italic',
    lineHeight: 20,
    marginBottom: 12,
  },
  testimonialAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  testimonialAvatar: {
    fontSize: 24,
  },
  testimonialName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  testimonialRole: {
    fontSize: 12,
    color: '#888',
  },
  // Comparison
  comparisonContainer: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 16,
  },
  comparisonHeader: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  comparisonColumn: {
    flex: 1,
  },
  proColumn: {
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    borderRadius: 8,
    padding: 8,
    marginLeft: 8,
  },
  comparisonColumnTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    textAlign: 'center',
  },
  comparisonColumnTitlePro: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6C5CE7',
    textAlign: 'center',
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  featureColumn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureEmoji: {
    fontSize: 18,
  },
  featureText: {
    fontSize: 14,
    color: '#ccc',
  },
  checkColumn: {
    flex: 1,
    alignItems: 'center',
  },
  proCheckColumn: {
    backgroundColor: 'rgba(108, 92, 231, 0.05)',
    borderRadius: 4,
    paddingVertical: 8,
    marginLeft: 8,
  },
  comparisonUpgrade: {
    marginTop: 16,
    borderRadius: 14,
    overflow: 'hidden',
  },
  comparisonUpgradeGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  comparisonUpgradeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  // Offline
  offlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  offlineIndicatorActive: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
  },
  offlineText: {
    fontSize: 12,
    color: '#FF6B35',
  },
  syncingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
  },
});

export default PremiumScreen;
