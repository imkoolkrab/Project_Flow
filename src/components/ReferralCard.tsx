import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Share,
  Clipboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND, SHADOWS } from '../constants/theme';
import { referralEngine } from '../services/referralEngine';

interface ReferralStats {
  totalReferrals: number;
  convertedReferrals: number;
  premiumDaysEarned: number;
}

export function ReferralCard() {
  const [referralCode, setReferralCode] = useState('');
  const [stats, setStats] = useState<ReferralStats>({
    totalReferrals: 0,
    convertedReferrals: 0,
    premiumDaysEarned: 0,
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadReferralData();
  }, []);

  const loadReferralData = async () => {
    const code = referralEngine.getReferralCode();
    const referralStats = referralEngine.getStats();

    setReferralCode(code);
    if (referralStats) setStats(referralStats);
  };

  const handleShare = async () => {
    try {
      await referralEngine.shareReferralLink();
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handleCopyCode = () => {
    Clipboard.setString(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const daysToNextReward = 30 - stats.premiumDaysEarned;
  const progressToNextReward = (stats.convertedReferrals % 1) * 100;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <LinearGradient
            colors={[BRAND.pink, BRAND.blue]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconGradient}
          >
            <Ionicons name="gift" size={28} color="#FFFFFF" />
          </LinearGradient>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Invite Friends</Text>
          <Text style={styles.subtitle}>Get 1 month free for each friend</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.totalReferrals}</Text>
          <Text style={styles.statLabel}>Friends Invited</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.convertedReferrals}</Text>
          <Text style={styles.statLabel}>Active Users</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{Math.floor(stats.premiumDaysEarned / 30)}</Text>
          <Text style={styles.statLabel}>Months Earned</Text>
        </View>
      </View>

      {/* Referral Code */}
      <View style={styles.codeSection}>
        <Text style={styles.codeLabel}>Your Referral Code</Text>
        <TouchableOpacity
          style={styles.codeBox}
          onPress={handleCopyCode}
          activeOpacity={0.7}
        >
          <Text style={styles.codeText}>{referralCode}</Text>
          <View style={styles.copyButton}>
            <Ionicons
              name={copied ? 'checkmark' : 'copy-outline'}
              size={20}
              color={copied ? '#34C759' : BRAND.blue}
            />
          </View>
        </TouchableOpacity>
        {copied && (
          <Text style={styles.copiedText}>✓ Copied to clipboard!</Text>
        )}
      </View>

      {/* Rewards Info */}
      <View style={styles.rewardsSection}>
        <Text style={styles.rewardsTitle}>🎁 Rewards</Text>
        <View style={styles.rewardItem}>
          <Ionicons name="checkmark-circle" size={20} color={BRAND.pink} />
          <Text style={styles.rewardText}>1 friend = 1 month Premium free</Text>
        </View>
        <View style={styles.rewardItem}>
          <Ionicons name="checkmark-circle" size={20} color={BRAND.pink} />
          <Text style={styles.rewardText}>5 friends = 3 months free (bonus!)</Text>
        </View>
        <View style={styles.rewardItem}>
          <Ionicons name="checkmark-circle" size={20} color={BRAND.pink} />
          <Text style={styles.rewardText}>20 friends = Lifetime Premium 🏆</Text>
        </View>
      </View>

      {/* Share Button */}
      <TouchableOpacity
        style={styles.shareButton}
        onPress={handleShare}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[BRAND.pink, BRAND.blue]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shareGradient}
        >
          <Ionicons name="share-social" size={20} color="#FFFFFF" />
          <Text style={styles.shareText}>Share with Friends</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Fine Print */}
      <Text style={styles.finePrint}>
        Your friends get a 14-day trial. You get rewards when they start using Flow!
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.md,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    ...SHADOWS.sm,
  },
  iconGradient: {
    flex: 1,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: BRAND.pink,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: FONT_SIZES.caption2,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.sm,
  },

  // Referral Code
  codeSection: {
    marginBottom: SPACING.lg,
  },
  codeLabel: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: BRAND.blue,
    borderStyle: 'dashed' as any,
  },
  codeText: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: BRAND.blue,
    letterSpacing: 2,
    textAlign: 'center',
  },
  copyButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.tintLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copiedText: {
    fontSize: FONT_SIZES.caption2,
    color: '#34C759',
    textAlign: 'center',
    marginTop: SPACING.sm,
    fontWeight: '600',
  },

  // Rewards
  rewardsSection: {
    backgroundColor: COLORS.tintLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  rewardsTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  rewardText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textPrimary,
    flex: 1,
  },

  // Share Button
  shareButton: {
    borderRadius: RADIUS.button,
    overflow: 'hidden',
    ...SHADOWS.md,
    marginBottom: SPACING.sm,
  },
  shareGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  shareText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Fine Print
  finePrint: {
    fontSize: FONT_SIZES.caption2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
});
