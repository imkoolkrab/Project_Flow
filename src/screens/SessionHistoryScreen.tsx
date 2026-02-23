import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { COLORS, SPACING, RADIUS, LAYOUT, ThemeColors } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { storageQueue } from '../hooks/useBatchedStore';
import { useSession } from '../hooks/useSession';
import { Session } from '../types';
import { Card } from '../components';

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    screenHeader: { paddingHorizontal: SPACING.md, paddingTop: SPACING.md, paddingBottom: SPACING.sm },
    title: { fontSize: 28, fontWeight: '700', color: colors.textPrimary },
    subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
    listContent: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.xl + LAYOUT.tabBarHeight },
    header: { marginBottom: SPACING.md },
    statsCard: { padding: SPACING.md, marginBottom: SPACING.md },
    statsRow: { flexDirection: 'row' as const, alignItems: 'center' as const },
    statItem: { flex: 1, alignItems: 'center' as const },
    statValue: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
    statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
    statDivider: { width: 1, height: 30, backgroundColor: colors.divider },
    filterContainer: { flexDirection: 'row' as const, alignItems: 'center' as const, marginBottom: SPACING.sm },
    filterLabel: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginRight: SPACING.sm },
    filterChips: { flexDirection: 'row' as const, gap: SPACING.xs },
    filterChip: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.full, backgroundColor: colors.subtle },
    filterChipActive: { backgroundColor: colors.tint },
    filterChipText: { fontSize: 13, fontWeight: '500', color: colors.textSecondary },
    filterChipTextActive: { color: '#FFFFFF' },
    sortContainer: { flexDirection: 'row' as const, alignItems: 'center' as const, marginBottom: SPACING.md },
    sortLabel: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginRight: SPACING.sm },
    sortButtons: { flexDirection: 'row' as const, gap: SPACING.xs },
    sortButton: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: colors.divider },
    sortButtonActive: { backgroundColor: colors.tintLight, borderColor: colors.tint },
    sortButtonText: { fontSize: 13, fontWeight: '500', color: colors.textSecondary },
    sortButtonTextActive: { color: colors.tint },
    sessionCard: { marginBottom: SPACING.sm, padding: SPACING.md },
    sessionRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'flex-start' as const },
    sessionInfo: { flex: 1, marginRight: SPACING.sm },
    sessionMode: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: 2 },
    sessionDateTime: { fontSize: 12, color: colors.textTertiary, marginBottom: 2 },
    sessionIntention: { fontSize: 12, color: colors.textSecondary, fontStyle: 'italic' as const, marginTop: 4 },
    sessionRight: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: SPACING.sm },
    sessionDuration: { backgroundColor: colors.subtle, paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: RADIUS.sm },
    sessionDurationText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
    completedBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.successLight, alignItems: 'center' as const, justifyContent: 'center' as const },
    completedIcon: { fontSize: 12, color: colors.success },
    incompleteBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.subtle, alignItems: 'center' as const, justifyContent: 'center' as const },
    incompleteIcon: { fontSize: 12, color: colors.textTertiary },
    sessionMeta: { flexDirection: 'row' as const, marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: colors.divider, gap: SPACING.md },
    metaItem: { flexDirection: 'row' as const, alignItems: 'center' as const },
    metaLabel: { fontSize: 12, color: colors.textSecondary },
    emptyContainer: { marginTop: SPACING.xl },
    emptyCard: { alignItems: 'center' as const, paddingVertical: SPACING.xl * 2 },
    emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
    emptyText: { fontSize: 16, fontWeight: '600', color: colors.textSecondary, marginBottom: SPACING.xs },
    emptySubtext: { fontSize: 14, color: colors.textTertiary, textAlign: 'center' as const, paddingHorizontal: SPACING.lg },
  });
}

function useStyles() {
  const { colors } = useThemeColors();
  return useMemo(() => makeStyles(colors), [colors]);
}

// Filter types
type FilterType = 'all' | 'completed' | 'incomplete';
type SortType = 'date' | 'duration';

// Memoized session row component for optimal performance
const SessionRow = React.memo<{
  session: Session;
  onPress?: () => void;
}>(({ session, onPress }) => {
  const styles = useStyles();
  const modeLabels: Record<string, string> = {
    pomodoro: '🍅 Pomodoro',
    deep: '🧠 Deep Focus',
    quick: '⚡ Quick Focus',
    breathe: '🍃 Breathe',
    meditate: '🌸 Meditate',
    stretch: '🧘 Stretch',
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
  const styles = useStyles();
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
const EmptyState = React.memo(() => {
  const styles = useStyles();
  return (
    <View style={styles.emptyContainer}>
      <Card style={styles.emptyCard}>
        <Text style={styles.emptyIcon}>🎯</Text>
        <Text style={styles.emptyText}>No sessions found</Text>
        <Text style={styles.emptySubtext}>
          Start your first focus session to see your history here!
        </Text>
      </Card>
    </View>
  );
});

EmptyState.displayName = 'EmptyState';

// Main screen component
export function SessionHistoryScreen() {
  const styles = useStyles();
  const { sessions, stats } = useSession();
  const [filter, setFilter] = useState<FilterType>('all');
  const [sort, setSort] = useState<SortType>('date');

  // Force flush any pending writes so latest sessions are visible
  useEffect(() => {
    storageQueue.forceFlush();
  }, []);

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
