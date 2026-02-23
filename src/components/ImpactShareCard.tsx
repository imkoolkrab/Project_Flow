/**
 * ImpactShareCard — Visual share card with impact stats.
 * Designed for Instagram Story dimensions (1080×1920 aspect ratio).
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import { ImpactShareCardData } from '../services/referralImpactBridge';

interface ImpactShareCardProps {
  data: ImpactShareCardData;
}

export function ImpactShareCard({ data }: ImpactShareCardProps) {
  return (
    <View style={s.card}>
      {/* Background gradient visual */}
      <View style={s.gradientBg} />

      {/* App branding */}
      <Text style={s.brandName}>Flow</Text>
      <Text style={s.brandTagline}>Focus Timer & Deep Work</Text>

      {/* Main stat */}
      <View style={s.mainStat}>
        <Text style={s.treeEmoji}>🌳</Text>
        <Text style={s.treeCount}>{data.treeCount}</Text>
        <Text style={s.treeLabel}>Trees Planted</Text>
      </View>

      {/* Impact stats grid */}
      <View style={s.statsGrid}>
        <View style={s.statCell}>
          <Text style={s.statIcon}>🌍</Text>
          <Text style={s.statValue}>{data.carbonOffset}</Text>
          <Text style={s.statLabel}>CO₂ Offset</Text>
        </View>
        <View style={s.statCell}>
          <Text style={s.statIcon}>👥</Text>
          <Text style={s.statValue}>{data.friendsInvited}</Text>
          <Text style={s.statLabel}>Friends Invited</Text>
        </View>
        <View style={s.statCell}>
          <Text style={s.statIcon}>🤝</Text>
          <Text style={s.statValue}>{data.friendshipTrees}</Text>
          <Text style={s.statLabel}>Friendship Trees</Text>
        </View>
        <View style={s.statCell}>
          <Text style={s.statIcon}>🏅</Text>
          <Text style={s.statValue}>{data.impactRank}</Text>
          <Text style={s.statLabel}>Impact Rank</Text>
        </View>
      </View>

      {/* Referral CTA */}
      <View style={s.referralSection}>
        <Text style={s.referralText}>Join me on Flow!</Text>
        <View style={s.codeBox}>
          <Text style={s.codeLabel}>Referral Code</Text>
          <Text style={s.codeValue}>{data.referralCode}</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    aspectRatio: 9 / 16,
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#0D3B2E',
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0D3B2E',
  },
  brandName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 2,
  },
  brandTagline: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
    letterSpacing: 1,
  },
  mainStat: {
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  treeEmoji: {
    fontSize: 56,
    marginBottom: SPACING.sm,
  },
  treeCount: {
    fontSize: 56,
    fontWeight: '900',
    color: '#34C759',
    lineHeight: 60,
  },
  treeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    alignSelf: 'stretch',
  },
  statCell: {
    width: '47%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  statLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  referralSection: {
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  referralText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: SPACING.sm,
  },
  codeBox: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    alignSelf: 'stretch',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  codeLabel: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  codeValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#34C759',
    letterSpacing: 3,
  },
});
