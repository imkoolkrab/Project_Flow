/**
 * AIInsightCard Component
 * Displays AI-generated insights with actionable options
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { AIInsight } from '../services/ai/types';

interface AIInsightCardProps {
  insight: AIInsight;
  onAction?: (action: AIInsight['action']) => void;
  compact?: boolean;
}

const PRIORITY_COLORS = {
  critical: COLORS.error,
  high: COLORS.warning,
  medium: COLORS.tint,
  low: COLORS.textTertiary,
};

const TYPE_ICONS: Record<string, string> = {
  pattern_discovery: '🔍',
  performance_trend: '📈',
  habit_formation: '🌱',
  optimization_opportunity: '⚡',
  milestone_approaching: '🏆',
  streak_insight: '🔥',
  wellness_recommendation: '🧘',
  goal_adjustment: '🎯',
  time_optimization: '⏰',
  anomaly_detected: '⚠️',
};

export function AIInsightCard({ insight, onAction, compact = false }: AIInsightCardProps) {
  const priorityColor = PRIORITY_COLORS[insight.priority];
  const icon = TYPE_ICONS[insight.type] || '💡';

  if (compact) {
    return (
      <TouchableOpacity
        style={styles.compactCard}
        onPress={() => insight.action && onAction?.(insight.action)}
        activeOpacity={insight.actionable ? 0.7 : 1}
        disabled={!insight.actionable}
      >
        <Text style={styles.compactIcon}>{icon}</Text>
        <View style={styles.compactContent}>
          <Text style={styles.compactTitle} numberOfLines={1}>
            {insight.title}
          </Text>
          <Text style={styles.compactDescription} numberOfLines={1}>
            {insight.description}
          </Text>
        </View>
        {insight.actionable && (
          <Text style={styles.compactArrow}>→</Text>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, { borderLeftColor: priorityColor }]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{insight.title}</Text>
          <View style={[styles.priorityBadge, { backgroundColor: `${priorityColor}20` }]}>
            <Text style={[styles.priorityText, { color: priorityColor }]}>
              {insight.priority.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.description}>{insight.description}</Text>

      {insight.actionable && insight.action && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onAction?.(insight.action)}
          activeOpacity={0.7}
        >
          <Text style={styles.actionButtonText}>{insight.action.label}</Text>
          <Text style={styles.actionButtonArrow}>→</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

interface AIInsightListProps {
  insights: AIInsight[];
  onAction?: (action: AIInsight['action']) => void;
  maxItems?: number;
  compact?: boolean;
}

export function AIInsightList({ insights, onAction, maxItems = 5, compact = false }: AIInsightListProps) {
  const displayInsights = insights.slice(0, maxItems);

  if (displayInsights.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>💡</Text>
        <Text style={styles.emptyText}>
          Keep focusing to unlock personalized insights
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {displayInsights.map((insight) => (
        <AIInsightCard
          key={insight.id}
          insight={insight}
          onAction={onAction}
          compact={compact}
        />
      ))}
      {insights.length > maxItems && (
        <Text style={styles.moreText}>
          +{insights.length - maxItems} more insights
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Full Card
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  icon: {
    fontSize: 24,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
    letterSpacing: -0.2,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  priorityText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.tintLight,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xs,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.tint,
  },
  actionButtonArrow: {
    fontSize: 16,
    color: COLORS.tint,
  },

  // Compact Card
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  compactIcon: {
    fontSize: 18,
  },
  compactContent: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    letterSpacing: -0.1,
  },
  compactDescription: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  compactArrow: {
    fontSize: 14,
    color: COLORS.textTertiary,
  },

  // List
  list: {
    gap: SPACING.xs,
  },
  moreText: {
    fontSize: 12,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  emptyIcon: {
    fontSize: 32,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
});

export default AIInsightCard;
