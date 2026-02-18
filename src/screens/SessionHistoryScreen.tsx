import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { COLORS, SPACING, RADIUS, LAYOUT } from '../constants/theme';
import { useSession } from '../hooks/useSession';
import { Session } from '../types';
import { Card } from '../components';

// Filter types
type FilterType = 'all' | 'completed' | 'incomplete';
type SortType = 'date' | 'duration';

// Memoized session row component for optimal performance
const SessionRow = React.memo<{
  session: Session;
  onPress?: () => void;
}>(({ session, onPress }) => {
  const modeLabels: Record<string, string> = {
    pomodoro: '🍅 Pomodoro',
    deep: '🧠 Deep Focus',
    quick: '⚡ Quick Focus',
  };

  const modeLabel = modeLabels[session.mode] || session.mode;
  const sessionDate = new Date(session.date);
  const isToday = sessionDate.toDateString() === new Date().toDateString();
  const isYesterday = sessionDate.toDateString() === new Date(Date.now() - 86400000).toDateString();

  const dateLabel = isToday
    ? 'Today'
    : isYesterday
      ? 'Yesterday'
      : sessionDate.toLocaleDateString([], { month: 'short', day: 'numeric' });

  const timeLabel = sessionDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.7 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      <Card style={styles.sessionCard}>
        <View style={styles.sessionRow}>
          {/* Left: Mode & Date/Time */}
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionMode}>{modeLabel}</Text>
            <Text style={styles.sessionDateTime}>
              {dateLabel} · {timeLabel}
            </Text>
            {session.intention && (
              <Text style={styles.sessionIntention} numberOfLines={1}>
                {session.intention}
              </Text>
            )}
          </View>

          {/* Right: Duration & Status */}
          <View style={styles.sessionRight}>
            <View style={styles.sessionDuration}>
              <Text style={styles.sessionDurationText}>{session.duration}m</Text>
            </View>
            {session.completed ? (
              <View style={styles.completedBadge}>
                <Text style={styles.completedIcon}>✓</Text>
              </View>
            ) : (
              <View style={styles.incompleteBadge}>
                <Text style={styles.incompleteIcon}>○</Text>
              </View>
            )}
          </View>
        </View>

        {/* Bottom row: Rating & Flow Score */}
        {(session.rating || session.flowScore) && (
          <View style={styles.sessionMeta}>
            {session.rating && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>
                  {['😫', '😐', '🙂', '😊', '🤩'][session.rating - 1]} Flow
                </Text>
              </View>
            )}
            {session.flowScore && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Score: {session.flowScore}</Text>
              </View>
            )}
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
});

SessionRow.displayName = 'SessionRow';

// Header component
const ListHeader = React.memo<{
  totalSessions: number;
  totalMinutes: number;
  completedCount: number;
  filter: FilterType;
  sort: SortType;
  onFilterChange: (filter: FilterType) => void;
  onSortChange: (sort: SortType) => void;
}>(({ totalSessions, totalMinutes, completedCount, filter, onFilterChange, sort, onSortChange }) => {
  const completionRate = totalSessions > 0
    ? Math.round((completedCount / totalSessions) * 100)
    : 0;

  return (
    <View style={styles.header}>
      {/* Stats Summary */}
      <Card style={styles.statsCard}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{totalSessions}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round(totalMinutes / 60)}h</Text>
            <Text style={styles.statLabel}>Total Time</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{completionRate}%</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>
      </Card>

      {/* Filter Chips */}
      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Filter:</Text>
        <View style={styles.filterChips}>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
            onPress={() => onFilterChange('all')}
          >
            <Text style={[styles.filterChipText, filter === 'all' && styles.filterChipTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'completed' && styles.filterChipActive]}
            onPress={() => onFilterChange('completed')}
          >
            <Text style={[styles.filterChipText, filter === 'completed' && styles.filterChipTextActive]}>
              Completed
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'incomplete' && styles.filterChipActive]}
            onPress={() => onFilterChange('incomplete')}
          >
            <Text style={[styles.filterChipText, filter === 'incomplete' && styles.filterChipTextActive]}>
              Incomplete
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <Text style={styles.sortLabel}>Sort by:</Text>
        <View style={styles.sortButtons}>
          <TouchableOpacity
            style={[styles.sortButton, sort === 'date' && styles.sortButtonActive]}
            onPress={() => onSortChange('date')}
          >
            <Text style={[styles.sortButtonText, sort === 'date' && styles.sortButtonTextActive]}>
              Date
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sortButton, sort === 'duration' && styles.sortButtonActive]}
            onPress={() => onSortChange('duration')}
          >
            <Text style={[styles.sortButtonText, sort === 'duration' && styles.sortButtonTextActive]}>
              Duration
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

ListHeader.displayName = 'ListHeader';

// Empty state component
const EmptyState = React.memo(() => (
  <View style={styles.emptyContainer}>
    <Card style={styles.emptyCard}>
      <Text style={styles.emptyIcon}>🎯</Text>
      <Text style={styles.emptyText}>No sessions found</Text>
      <Text style={styles.emptySubtext}>
        Start your first focus session to see your history here!
      </Text>
    </Card>
  </View>
));

EmptyState.displayName = 'EmptyState';

// Main screen component
export function SessionHistoryScreen() {
  const { sessions, stats } = useSession();
  const [filter, setFilter] = useState<FilterType>('all');
  const [sort, setSort] = useState<SortType>('date');

  // Filter and sort sessions
  const filteredSessions = useMemo(() => {
    let filtered = [...sessions];

    // Apply filter
    if (filter === 'completed') {
      filtered = filtered.filter(s => s.completed);
    } else if (filter === 'incomplete') {
      filtered = filtered.filter(s => !s.completed);
    }

    // Apply sort
    if (sort === 'date') {
      filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else if (sort === 'duration') {
      filtered.sort((a, b) => b.duration - a.duration);
    }

    return filtered;
  }, [sessions, filter, sort]);

  // Stats for filtered sessions
  const filteredStats = useMemo(() => {
    const completed = filteredSessions.filter(s => s.completed).length;
    const totalMinutes = filteredSessions.reduce((sum, s) => sum + s.duration, 0);
    return {
      total: filteredSessions.length,
      completed,
      totalMinutes,
    };
  }, [filteredSessions]);

  // Callbacks
  const handleFilterChange = useCallback((newFilter: FilterType) => {
    setFilter(newFilter);
  }, []);

  const handleSortChange = useCallback((newSort: SortType) => {
    setSort(newSort);
  }, []);

  const handleSessionPress = useCallback((session: Session) => {
    // TODO: Navigate to session details or show modal
    console.log('Session pressed:', session.id);
  }, []);

  // FlashList render item
  const renderItem = useCallback(
    ({ item }: { item: Session }) => (
      <SessionRow session={item} onPress={() => handleSessionPress(item)} />
    ),
    [handleSessionPress]
  );

  // FlashList key extractor
  const keyExtractor = useCallback((item: Session) => item.id, []);

  // FlashList estimated item size (average height of session card)
  const estimatedItemSize = 80;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.screenHeader}>
        <Text style={styles.title}>Session History</Text>
        <Text style={styles.subtitle}>
          {sessions.length} session{sessions.length !== 1 ? 's' : ''} total
        </Text>
      </View>

      <FlashList
        data={filteredSessions}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        estimatedItemSize={estimatedItemSize}
        ListHeaderComponent={
          <ListHeader
            totalSessions={filteredStats.total}
            totalMinutes={filteredStats.totalMinutes}
            completedCount={filteredStats.completed}
            filter={filter}
            sort={sort}
            onFilterChange={handleFilterChange}
            onSortChange={handleSortChange}
          />
        }
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        // Performance optimizations
        drawDistance={400}
        overrideItemLayout={(layout, item) => {
          // Dynamic height based on session content
          const baseHeight = 70;
          const hasIntention = item.intention ? 20 : 0;
          const hasMeta = item.rating || item.flowScore ? 25 : 0;
          layout.size = baseHeight + hasIntention + hasMeta;
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  screenHeader: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl + LAYOUT.tabBarHeight,
  },

  // Header Stats
  header: {
    marginBottom: SPACING.md,
  },
  statsCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.divider,
  },

  // Filters
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  filterChips: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
  },
  filterChipActive: {
    backgroundColor: COLORS.tint,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },

  // Sort
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sortLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  sortButtons: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  sortButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  sortButtonActive: {
    backgroundColor: COLORS.tintLight,
    borderColor: COLORS.tint,
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  sortButtonTextActive: {
    color: COLORS.tint,
  },

  // Session Card
  sessionCard: {
    marginBottom: SPACING.sm,
    padding: SPACING.md,
  },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sessionInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  sessionMode: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  sessionDateTime: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginBottom: 2,
  },
  sessionIntention: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
  },
  sessionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sessionDuration: {
    backgroundColor: COLORS.subtle,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  sessionDurationText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  completedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.successLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedIcon: {
    fontSize: 12,
    color: COLORS.success,
  },
  incompleteBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  incompleteIcon: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  sessionMeta: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    gap: SPACING.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  // Empty State
  emptyContainer: {
    marginTop: SPACING.xl,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textTertiary,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
});
