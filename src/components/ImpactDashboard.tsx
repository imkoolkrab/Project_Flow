/**
 * Impact Dashboard Component
 *
 * Beautiful visualization of user's real-world environmental impact
 * through focus sessions - tree planting, CO2 offset, community goals
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Modal,
  Share,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import {
  RealWorldImpactService,
  TREE_SPECIES,
  PARTNER_ORGANIZATIONS,
  IMPACT_RANKS,
  TreeSpecies,
  EnvironmentalStats,
  VirtualTree,
} from '../services/realWorldImpactService';
import { ReferralImpactBridge, SharedImpactStats } from '../services/referralImpactBridge';

const { width, height } = Dimensions.get('window');

// Color constants
const COLORS = {
  primary: '#0D7C66',
  success: '#34C759',
  warning: '#E8863A',
  danger: '#FF3B30',
  purple: '#14A38B',
  pink: '#E8863A',
  teal: '#14A38B',
  background: '#F2F2F7',
  card: '#FFFFFF',
  text: '#1C1C1E',
  textSecondary: '#8E8E93',
  border: '#E5E5EA',
};

// ============================================
// ANIMATED TREE COMPONENT
// ============================================

interface AnimatedTreeProps {
  tree: VirtualTree;
  index: number;
  onPress?: () => void;
}

const AnimatedTree: React.FC<AnimatedTreeProps> = ({ tree, index, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const swayAnim = useRef(new Animated.Value(0)).current;
  const speciesConfig = TREE_SPECIES[tree.species];

  useEffect(() => {
    // Entrance animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      delay: index * 50,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Gentle sway animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(swayAnim, {
          toValue: 1,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(swayAnim, {
          toValue: -1,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const rotation = swayAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-3deg', '3deg'],
  });

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Animated.View
        style={[
          styles.treeContainer,
          {
            transform: [
              { scale: scaleAnim },
              { rotate: rotation },
            ],
          },
        ]}
      >
        <Text style={styles.treeEmoji}>{speciesConfig.emoji}</Text>
        {tree.rarity !== 'common' && (
          <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(tree.rarity) }]}>
            <Text style={styles.rarityText}>{tree.rarity[0].toUpperCase()}</Text>
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const getRarityColor = (rarity: string): string => {
  const colors: Record<string, string> = {
    uncommon: '#34C759',
    rare: '#14A38B',
    epic: '#E8863A',
    legendary: '#E8863A',
  };
  return colors[rarity] || COLORS.textSecondary;
};

// ============================================
// STAT CARD COMPONENT
// ============================================

interface StatCardProps {
  icon: string;
  iconColor: string;
  label: string;
  value: string | number;
  subtitle?: string;
  gradient?: string[];
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  icon,
  iconColor,
  label,
  value,
  subtitle,
  gradient,
  onPress,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const content = (
    <View style={styles.statCardInner}>
      <View style={[styles.statIconContainer, { backgroundColor: iconColor + '20' }]}>
        <Ionicons name={icon as any} size={24} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  return (
    <TouchableOpacity
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      activeOpacity={0.9}
      disabled={!onPress}
    >
      <Animated.View style={[styles.statCard, { transform: [{ scale: scaleAnim }] }]}>
        {gradient ? (
          <LinearGradient colors={gradient as [string, string, ...string[]]} style={styles.statCardGradient}>
            {content}
          </LinearGradient>
        ) : (
          content
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

// ============================================
// PROGRESS RING COMPONENT
// ============================================

interface ProgressRingProps {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  backgroundColor?: string;
  children?: React.ReactNode;
}

const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size,
  strokeWidth,
  color,
  backgroundColor = '#E5E5EA',
  children,
}) => {
  const animatedProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: progress,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  return (
    <View style={[styles.progressRingContainer, { width: size, height: size }]}>
      {/* Background ring */}
      <View
        style={[
          styles.progressRingBackground,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: backgroundColor,
          },
        ]}
      />
      {/* Progress ring - simplified for React Native */}
      <View
        style={[
          styles.progressRingProgress,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: color,
            borderTopColor: progress >= 25 ? color : 'transparent',
            borderRightColor: progress >= 50 ? color : 'transparent',
            borderBottomColor: progress >= 75 ? color : 'transparent',
            borderLeftColor: progress > 0 ? color : 'transparent',
            transform: [{ rotate: '-90deg' }],
          },
        ]}
      />
      {/* Center content */}
      <View style={styles.progressRingContent}>{children}</View>
    </View>
  );
};

// ============================================
// MILESTONE CARD COMPONENT
// ============================================

interface MilestoneCardProps {
  title: string;
  icon: string;
  currentTrees: number;
  targetTrees: number;
  reward: string;
  isUnlocked: boolean;
}

const MilestoneCard: React.FC<MilestoneCardProps> = ({
  title,
  icon,
  currentTrees,
  targetTrees,
  reward,
  isUnlocked,
}) => {
  const progress = Math.min((currentTrees / targetTrees) * 100, 100);

  return (
    <View style={[styles.milestoneCard, isUnlocked && styles.milestoneCardUnlocked]}>
      <View style={styles.milestoneHeader}>
        <View style={[styles.milestoneIcon, isUnlocked && styles.milestoneIconUnlocked]}>
          <Text style={styles.milestoneIconText}>{icon}</Text>
        </View>
        <View style={styles.milestoneInfo}>
          <Text style={[styles.milestoneTitle, isUnlocked && styles.milestoneTitleUnlocked]}>
            {title}
          </Text>
          <Text style={styles.milestoneReward}>{reward}</Text>
        </View>
        {isUnlocked && (
          <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
        )}
      </View>
      <View style={styles.milestoneProgressContainer}>
        <View style={styles.milestoneProgressBar}>
          <View
            style={[
              styles.milestoneProgressFill,
              { width: `${progress}%`, backgroundColor: isUnlocked ? COLORS.success : COLORS.primary },
            ]}
          />
        </View>
        <Text style={styles.milestoneProgressText}>
          {currentTrees}/{targetTrees} trees
        </Text>
      </View>
    </View>
  );
};

// ============================================
// COMMUNITY CARD COMPONENT
// ============================================

interface CommunityCardProps {
  totalTrees: number;
  activeUsers: number;
  globalGoal: number;
  recentActivity: { user: string; trees: number; time: string }[];
}

const CommunityCard: React.FC<CommunityCardProps> = ({
  totalTrees,
  activeUsers,
  globalGoal,
  recentActivity,
}) => {
  const progress = (totalTrees / globalGoal) * 100;

  return (
    <View style={styles.communityCard}>
      <LinearGradient
        colors={['#34C759', '#30D158']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.communityGradient}
      >
        <View style={styles.communityHeader}>
          <Ionicons name="earth" size={32} color="#fff" />
          <Text style={styles.communityTitle}>Flow Community Impact</Text>
        </View>

        <View style={styles.communityStats}>
          <View style={styles.communityStat}>
            <Text style={styles.communityStatValue}>{(totalTrees / 1000000).toFixed(1)}M</Text>
            <Text style={styles.communityStatLabel}>Trees Planted</Text>
          </View>
          <View style={styles.communityStatDivider} />
          <View style={styles.communityStat}>
            <Text style={styles.communityStatValue}>{(activeUsers / 1000).toFixed(0)}K</Text>
            <Text style={styles.communityStatLabel}>Active Users</Text>
          </View>
        </View>

        <View style={styles.communityGoal}>
          <Text style={styles.communityGoalText}>
            Global Goal: {(globalGoal / 1000000).toFixed(0)}M Trees
          </Text>
          <View style={styles.communityProgressBar}>
            <View style={[styles.communityProgressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.communityProgressText}>{progress.toFixed(1)}% Complete</Text>
        </View>

        <View style={styles.recentActivity}>
          <Text style={styles.recentActivityTitle}>Recent Activity</Text>
          {recentActivity.slice(0, 3).map((activity, index) => (
            <View key={index} style={styles.activityItem}>
              <Text style={styles.activityText}>
                {activity.user} planted {activity.trees} tree{activity.trees > 1 ? 's' : ''} {activity.time}
              </Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </View>
  );
};

// ============================================
// PARTNER SELECTOR COMPONENT
// ============================================

interface PartnerSelectorProps {
  selectedPartner: string;
  onSelect: (partnerId: string) => void;
}

const PartnerSelector: React.FC<PartnerSelectorProps> = ({ selectedPartner, onSelect }) => {
  return (
    <View style={styles.partnerSection}>
      <Text style={styles.sectionTitle}>Tree Planting Partners</Text>
      <Text style={styles.sectionSubtitle}>Choose where your trees are planted</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {PARTNER_ORGANIZATIONS.map((partner) => (
          <TouchableOpacity
            key={partner.id}
            style={[
              styles.partnerCard,
              selectedPartner === partner.id && styles.partnerCardSelected,
            ]}
            onPress={() => onSelect(partner.id)}
          >
            <Text style={styles.partnerLogo}>{partner.logo}</Text>
            <Text style={styles.partnerName}>{partner.name}</Text>
            <Text style={styles.partnerRegions}>{partner.regions.join(', ')}</Text>
            <View style={styles.partnerCost}>
              <Ionicons name="leaf" size={14} color={COLORS.success} />
              <Text style={styles.partnerCostText}>{partner.costPerTree} coins/tree</Text>
            </View>
            {selectedPartner === partner.id && (
              <View style={styles.partnerSelectedBadge}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// ============================================
// MAIN IMPACT DASHBOARD COMPONENT
// ============================================

interface ImpactDashboardProps {
  onDonate?: () => void;
  onShare?: () => void;
}

export const ImpactDashboard: React.FC<ImpactDashboardProps> = ({ onDonate, onShare }) => {
  const [stats, setStats] = useState<EnvironmentalStats | null>(null);
  const [trees, setTrees] = useState<VirtualTree[]>([]);
  const [coins, setCoins] = useState(0);
  const [selectedPartner, setSelectedPartner] = useState('one_tree_planted');
  const [refreshing, setRefreshing] = useState(false);
  const [showForest, setShowForest] = useState(false);
  const [referralImpact, setReferralImpact] = useState<SharedImpactStats | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [statsData, treesData, coinsData, referralData] = await Promise.all([
        RealWorldImpactService.getStats(),
        RealWorldImpactService.getVirtualTrees(),
        RealWorldImpactService.getCoins(),
        ReferralImpactBridge.getSharedImpact(),
      ]);
      setStats(statsData);
      setTrees(treesData);
      setCoins(coinsData);
      setReferralImpact(referralData);
    } catch (error) {
      console.error('Failed to load impact data:', error);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleShare = async () => {
    if (!stats) return;

    try {
      await Share.share({
        message: `I've planted ${stats.totalVirtualTrees + stats.totalRealTrees} trees and offset ${stats.totalCarbonOffset.toFixed(1)}kg of CO2 by staying focused with Flow! Join me in making a real environmental impact. #FlowApp #PlantTrees`,
      });
      onShare?.();
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  if (!stats) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading impact data...</Text>
      </View>
    );
  }

  const totalTrees = stats.totalVirtualTrees + stats.totalRealTrees;
  const currentRank = IMPACT_RANKS.reduce(
    (current, r) => (totalTrees >= r.minTrees ? r : current),
    IMPACT_RANKS[0]
  );
  const nextRank = IMPACT_RANKS.find((r) => r.minTrees > totalTrees);
  const progressToNextRank = nextRank
    ? ((totalTrees - currentRank.minTrees) / (nextRank.minTrees - currentRank.minTrees)) * 100
    : 100;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.success} />
      }
    >
      {/* Hero Section */}
      <LinearGradient
        colors={['#2E7D32', '#4CAF50', '#81C784']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroSection}
      >
        <View style={styles.heroContent}>
          <Text style={styles.heroEmoji}>{currentRank.emoji}</Text>
          <Text style={styles.heroTitle}>{currentRank.rank}</Text>
          <Text style={styles.heroSubtitle}>
            {totalTrees} Trees Planted
          </Text>

          {nextRank && (
            <View style={styles.rankProgress}>
              <View style={styles.rankProgressBar}>
                <View style={[styles.rankProgressFill, { width: `${progressToNextRank}%` }]} />
              </View>
              <Text style={styles.rankProgressText}>
                {nextRank.minTrees - totalTrees} more to {nextRank.rank}
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Ionicons name="share-outline" size={20} color="#fff" />
          <Text style={styles.shareButtonText}>Share Impact</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard
          icon="leaf"
          iconColor={COLORS.success}
          label="Virtual Trees"
          value={stats.totalVirtualTrees}
          subtitle="Grown from focus"
        />
        <StatCard
          icon="earth"
          iconColor={COLORS.teal}
          label="Real Trees"
          value={stats.totalRealTrees}
          subtitle="Planted worldwide"
        />
        <StatCard
          icon="cloud-outline"
          iconColor={COLORS.purple}
          label="CO2 Offset"
          value={`${stats.totalCarbonOffset.toFixed(0)}kg`}
          subtitle="Per year"
        />
        <StatCard
          icon="wallet-outline"
          iconColor={COLORS.warning}
          label="Impact Coins"
          value={coins}
          subtitle="Available"
          onPress={onDonate}
        />
      </View>

      {/* Virtual Forest Preview */}
      <View style={styles.forestSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Virtual Forest</Text>
          <TouchableOpacity onPress={() => setShowForest(true)}>
            <Text style={styles.seeAllButton}>View All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.forestScroll}>
          {trees.slice(-10).map((tree, index) => (
            <AnimatedTree key={tree.id} tree={tree} index={index} />
          ))}
          {trees.length === 0 && (
            <View style={styles.emptyForest}>
              <Text style={styles.emptyForestEmoji}>🌱</Text>
              <Text style={styles.emptyForestText}>Complete focus sessions to grow trees!</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.forestStats}>
          <View style={styles.forestStat}>
            <Text style={styles.forestStatValue}>{stats.treeSpeciesCollected.length}</Text>
            <Text style={styles.forestStatLabel}>Species</Text>
          </View>
          <View style={styles.forestStat}>
            <Text style={styles.forestStatValue}>{stats.rareTreesUnlocked}</Text>
            <Text style={styles.forestStatLabel}>Rare Trees</Text>
          </View>
          <View style={styles.forestStat}>
            <Text style={styles.forestStatValue}>{stats.forestAge}</Text>
            <Text style={styles.forestStatLabel}>Days Old</Text>
          </View>
        </View>
      </View>

      {/* Partner Selection */}
      <PartnerSelector selectedPartner={selectedPartner} onSelect={setSelectedPartner} />

      {/* Community Impact */}
      <CommunityCard
        totalTrees={1247893 + totalTrees}
        activeUsers={89432}
        globalGoal={2000000}
        recentActivity={[
          { user: 'Alex M.', trees: 3, time: '2 min ago' },
          { user: 'Sarah K.', trees: 1, time: '5 min ago' },
          { user: 'Mike R.', trees: 5, time: '12 min ago' },
        ]}
      />

      {/* Milestones */}
      <View style={styles.milestonesSection}>
        <Text style={styles.sectionTitle}>Milestones</Text>
        {IMPACT_RANKS.slice(0, 5).map((rank) => (
          <MilestoneCard
            key={rank.rank}
            title={rank.rank}
            icon={rank.emoji}
            currentTrees={totalTrees}
            targetTrees={rank.minTrees}
            reward={`Unlock ${rank.rank} badge`}
            isUnlocked={totalTrees >= rank.minTrees}
          />
        ))}
      </View>

      {/* Referral Impact Section */}
      {referralImpact && referralImpact.totalReferrals > 0 && (
        <View style={styles.referralImpactSection}>
          <Text style={styles.sectionTitle}>Referral Impact</Text>
          <View style={styles.referralImpactCard}>
            <View style={styles.referralImpactRow}>
              <View style={styles.referralImpactStat}>
                <Text style={styles.referralImpactValue}>{referralImpact.friendsJoined}</Text>
                <Text style={styles.referralImpactLabel}>Friends Joined</Text>
              </View>
              <View style={styles.referralImpactStat}>
                <Text style={styles.referralImpactValue}>{referralImpact.friendshipTreesPlanted}</Text>
                <Text style={styles.referralImpactLabel}>Friendship Trees</Text>
              </View>
              <View style={styles.referralImpactStat}>
                <Text style={styles.referralImpactValue}>{referralImpact.referralCoinsEarned}</Text>
                <Text style={styles.referralImpactLabel}>Coins Earned</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.inviteCTAButton} onPress={onShare}>
              <Text style={styles.inviteCTAEmoji}>🌱</Text>
              <Text style={styles.inviteCTAText}>Invite Friends to Plant More</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Donate Button */}
      <TouchableOpacity style={styles.donateButton} onPress={onDonate}>
        <LinearGradient
          colors={[COLORS.success, '#2E7D32']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.donateGradient}
        >
          <Ionicons name="leaf" size={24} color="#fff" />
          <Text style={styles.donateButtonText}>Plant Real Trees</Text>
          <Text style={styles.donateSubtext}>{coins} coins available</Text>
        </LinearGradient>
      </TouchableOpacity>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ============================================
// COMPACT IMPACT WIDGET
// ============================================

interface ImpactWidgetProps {
  onPress?: () => void;
}

export const ImpactWidget: React.FC<ImpactWidgetProps> = ({ onPress }) => {
  const [stats, setStats] = useState<{ trees: number; carbon: string } | null>(null);

  useEffect(() => {
    const load = async () => {
      const summary = await RealWorldImpactService.getImpactSummary();
      setStats({ trees: summary.trees, carbon: summary.carbonOffset });
    };
    load();
  }, []);

  if (!stats) return null;

  return (
    <TouchableOpacity onPress={onPress} style={styles.widgetContainer}>
      <LinearGradient
        colors={['#E8F5E9', '#C8E6C9']}
        style={styles.widgetGradient}
      >
        <View style={styles.widgetContent}>
          <View style={styles.widgetLeft}>
            <Text style={styles.widgetEmoji}>🌳</Text>
            <View>
              <Text style={styles.widgetValue}>{stats.trees}</Text>
              <Text style={styles.widgetLabel}>Trees Planted</Text>
            </View>
          </View>
          <View style={styles.widgetDivider} />
          <View style={styles.widgetRight}>
            <Text style={styles.widgetValue}>{stats.carbon}</Text>
            <Text style={styles.widgetLabel}>CO2 Offset</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Hero Section
  heroSection: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  heroContent: {
    alignItems: 'center',
  },
  heroEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 5,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 15,
  },
  rankProgress: {
    width: '80%',
    alignItems: 'center',
  },
  rankProgressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  rankProgressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  rankProgressText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 20,
    alignSelf: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
    marginTop: -20,
  },
  statCard: {
    width: (width - 45) / 2,
    marginHorizontal: 5,
    marginVertical: 5,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  statCardGradient: {
    padding: 16,
  },
  statCardInner: {
    padding: 16,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Forest Section
  forestSection: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAllButton: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  forestScroll: {
    paddingVertical: 10,
  },
  treeContainer: {
    width: 60,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  treeEmoji: {
    fontSize: 40,
  },
  rarityBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rarityText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  emptyForest: {
    width: width - 40,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
  },
  emptyForestEmoji: {
    fontSize: 30,
  },
  emptyForestText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  forestStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginTop: 15,
  },
  forestStat: {
    alignItems: 'center',
  },
  forestStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  forestStatLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // Partner Section
  partnerSection: {
    marginTop: 25,
    paddingHorizontal: 20,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 15,
  },
  partnerCard: {
    width: 160,
    padding: 16,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  partnerCardSelected: {
    borderColor: COLORS.success,
  },
  partnerLogo: {
    fontSize: 30,
    marginBottom: 10,
  },
  partnerName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  partnerRegions: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  partnerCost: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  partnerCostText: {
    fontSize: 12,
    color: COLORS.success,
    marginLeft: 4,
  },
  partnerSelectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
  },

  // Community Card
  communityCard: {
    margin: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  communityGradient: {
    padding: 20,
  },
  communityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  communityTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginLeft: 12,
  },
  communityStats: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  communityStat: {
    alignItems: 'center',
    flex: 1,
  },
  communityStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  communityStatValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  communityStatLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  communityGoal: {
    marginBottom: 20,
  },
  communityGoalText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  communityProgressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  communityProgressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  communityProgressText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 6,
    textAlign: 'right',
  },
  recentActivity: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 15,
  },
  recentActivityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 10,
  },
  activityItem: {
    marginBottom: 6,
  },
  activityText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
  },

  // Milestones Section
  milestonesSection: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  milestoneCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  milestoneCardUnlocked: {
    borderWidth: 2,
    borderColor: COLORS.success,
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  milestoneIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  milestoneIconUnlocked: {
    backgroundColor: '#E8F5E9',
  },
  milestoneIconText: {
    fontSize: 24,
  },
  milestoneInfo: {
    flex: 1,
    marginLeft: 12,
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  milestoneTitleUnlocked: {
    color: COLORS.success,
  },
  milestoneReward: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  milestoneProgressContainer: {
    marginTop: 12,
  },
  milestoneProgressBar: {
    height: 6,
    backgroundColor: COLORS.background,
    borderRadius: 3,
    overflow: 'hidden',
  },
  milestoneProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  milestoneProgressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
    textAlign: 'right',
  },

  // Referral Impact
  referralImpactSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  referralImpactCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8F5E9',
  },
  referralImpactRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  referralImpactStat: {
    flex: 1,
    alignItems: 'center',
  },
  referralImpactValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  referralImpactLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  inviteCTAButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  inviteCTAEmoji: {
    fontSize: 16,
  },
  inviteCTAText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },

  // Donate Button
  donateButton: {
    margin: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  donateGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  donateButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginLeft: 10,
  },
  donateSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginLeft: 10,
  },

  // Progress Ring
  progressRingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressRingBackground: {
    position: 'absolute',
  },
  progressRingProgress: {
    position: 'absolute',
  },
  progressRingContent: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Widget
  widgetContainer: {
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  widgetGradient: {
    padding: 16,
  },
  widgetContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  widgetLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  widgetEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  widgetValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2E7D32',
  },
  widgetLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  widgetDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#C8E6C9',
    marginHorizontal: 15,
  },
  widgetRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
});

export default ImpactDashboard;
