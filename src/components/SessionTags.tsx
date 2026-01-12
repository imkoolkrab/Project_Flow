import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

/**
 * Session Tags & Project Tracking
 *
 * Features:
 * - Tag sessions with categories (work, study, creative, etc.)
 * - Project-based time tracking
 * - Category analytics
 * - Export reports for work
 */

export interface Tag {
  id: string;
  name: string;
  color: string;
  icon: string;
  usageCount: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  icon: string;
  totalMinutes: number;
  sessionCount: number;
  tags: string[];
  isActive: boolean;
  createdAt: Date;
  deadline?: Date;
  goalMinutes?: number;
}

export interface TaggedSession {
  id: string;
  duration: number;
  date: Date;
  projectId?: string;
  tags: string[];
  notes?: string;
}

// Pre-defined tags
export const DEFAULT_TAGS: Tag[] = [
  { id: 'work', name: 'Work', color: '#3B82F6', icon: '💼', usageCount: 0 },
  { id: 'study', name: 'Study', color: '#8B5CF6', icon: '📚', usageCount: 0 },
  { id: 'creative', name: 'Creative', color: '#EC4899', icon: '🎨', usageCount: 0 },
  { id: 'personal', name: 'Personal', color: '#22C55E', icon: '🏠', usageCount: 0 },
  { id: 'coding', name: 'Coding', color: '#06B6D4', icon: '💻', usageCount: 0 },
  { id: 'writing', name: 'Writing', color: '#F59E0B', icon: '✍️', usageCount: 0 },
  { id: 'reading', name: 'Reading', color: '#84CC16', icon: '📖', usageCount: 0 },
  { id: 'design', name: 'Design', color: '#F472B6', icon: '🎨', usageCount: 0 },
  { id: 'planning', name: 'Planning', color: '#A855F7', icon: '📋', usageCount: 0 },
  { id: 'meetings', name: 'Meetings', color: '#EF4444', icon: '👥', usageCount: 0 },
];

// Color options for custom tags/projects
const COLOR_OPTIONS = [
  '#3B82F6', '#8B5CF6', '#EC4899', '#22C55E', '#06B6D4',
  '#F59E0B', '#EF4444', '#84CC16', '#F472B6', '#A855F7',
];

// Icon options
const ICON_OPTIONS = [
  '💼', '📚', '🎨', '🏠', '💻', '✍️', '📖', '🎯', '📋', '👥',
  '🔬', '🎵', '🏋️', '🧘', '🎮', '📸', '🎬', '💡', '🚀', '⭐',
];

// Tag Pill Component
function TagPill({
  tag,
  isSelected,
  onPress,
  size = 'medium',
}: {
  tag: Tag;
  isSelected?: boolean;
  onPress?: () => void;
  size?: 'small' | 'medium' | 'large';
}) {
  const sizeConfig = {
    small: { padding: 6, fontSize: 11, iconSize: 12 },
    medium: { padding: 10, fontSize: 13, iconSize: 16 },
    large: { padding: 14, fontSize: 15, iconSize: 20 },
  }[size];

  return (
    <TouchableOpacity
      style={[
        styles.tagPill,
        {
          backgroundColor: isSelected ? tag.color : `${tag.color}15`,
          paddingHorizontal: sizeConfig.padding,
          paddingVertical: sizeConfig.padding / 2,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={{ fontSize: sizeConfig.iconSize }}>{tag.icon}</Text>
      <Text style={[
        styles.tagPillText,
        {
          color: isSelected ? '#FFFFFF' : tag.color,
          fontSize: sizeConfig.fontSize,
        },
      ]}>
        {tag.name}
      </Text>
    </TouchableOpacity>
  );
}

// Tag Selector Component
export function TagSelector({
  tags,
  selectedTags,
  onTagsChange,
  allowMultiple = true,
  showCreateNew = true,
}: {
  tags: Tag[];
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  allowMultiple?: boolean;
  showCreateNew?: boolean;
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(COLOR_OPTIONS[0]);
  const [newTagIcon, setNewTagIcon] = useState(ICON_OPTIONS[0]);

  const handleTagPress = (tagId: string) => {
    if (allowMultiple) {
      if (selectedTags.includes(tagId)) {
        onTagsChange(selectedTags.filter(t => t !== tagId));
      } else {
        onTagsChange([...selectedTags, tagId]);
      }
    } else {
      onTagsChange(selectedTags.includes(tagId) ? [] : [tagId]);
    }
  };

  return (
    <View style={styles.tagSelectorContainer}>
      <Text style={styles.tagSelectorLabel}>Tags</Text>

      {/* Tags grid */}
      <View style={styles.tagsGrid}>
        {tags.map((tag) => (
          <TagPill
            key={tag.id}
            tag={tag}
            isSelected={selectedTags.includes(tag.id)}
            onPress={() => handleTagPress(tag.id)}
          />
        ))}

        {/* Create new tag button */}
        {showCreateNew && (
          <TouchableOpacity
            style={styles.createTagButton}
            onPress={() => setShowCreate(true)}
          >
            <Text style={styles.createTagIcon}>+</Text>
            <Text style={styles.createTagText}>New Tag</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Create new tag form */}
      {showCreate && (
        <View style={styles.createTagForm}>
          <Text style={styles.createTagFormTitle}>Create New Tag</Text>

          <TextInput
            style={styles.createTagInput}
            value={newTagName}
            onChangeText={setNewTagName}
            placeholder="Tag name"
            placeholderTextColor={COLORS.textTertiary}
          />

          <Text style={styles.createTagLabel}>Color</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.colorOptions}>
              {COLOR_OPTIONS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    newTagColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setNewTagColor(color)}
                />
              ))}
            </View>
          </ScrollView>

          <Text style={styles.createTagLabel}>Icon</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.iconOptions}>
              {ICON_OPTIONS.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconOption,
                    newTagIcon === icon && styles.iconOptionSelected,
                  ]}
                  onPress={() => setNewTagIcon(icon)}
                >
                  <Text style={styles.iconOptionText}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <View style={styles.createTagActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowCreate(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.createButton, { backgroundColor: newTagColor }]}
              onPress={() => {
                // Create tag logic here
                setShowCreate(false);
                setNewTagName('');
              }}
              disabled={!newTagName}
            >
              <Text style={styles.createButtonText}>Create</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

// Project Card Component
function ProjectCard({
  project,
  onPress,
  isSelected,
}: {
  project: Project;
  onPress: () => void;
  isSelected?: boolean;
}) {
  const progress = project.goalMinutes
    ? Math.min(project.totalMinutes / project.goalMinutes, 1)
    : 0;

  return (
    <TouchableOpacity
      style={[
        styles.projectCard,
        isSelected && { borderColor: project.color },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Icon */}
      <View style={[styles.projectIcon, { backgroundColor: `${project.color}15` }]}>
        <Text style={styles.projectEmoji}>{project.icon}</Text>
      </View>

      {/* Info */}
      <View style={styles.projectInfo}>
        <Text style={styles.projectName}>{project.name}</Text>
        <Text style={styles.projectStats}>
          {Math.round(project.totalMinutes / 60)}h {project.totalMinutes % 60}m • {project.sessionCount} sessions
        </Text>
      </View>

      {/* Progress (if goal set) */}
      {project.goalMinutes && (
        <View style={styles.projectProgress}>
          <View style={styles.projectProgressBg}>
            <View style={[
              styles.projectProgressFill,
              { width: `${progress * 100}%`, backgroundColor: project.color }
            ]} />
          </View>
          <Text style={styles.projectProgressText}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
      )}

      {/* Selected indicator */}
      {isSelected && (
        <View style={[styles.selectedIndicator, { backgroundColor: project.color }]}>
          <Text style={styles.selectedIndicatorText}>✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// Project Selector
export function ProjectSelector({
  projects,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
}: {
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (projectId: string | null) => void;
  onCreateProject: () => void;
}) {
  return (
    <View style={styles.projectSelectorContainer}>
      <View style={styles.projectSelectorHeader}>
        <Text style={styles.projectSelectorLabel}>Project</Text>
        <TouchableOpacity onPress={onCreateProject}>
          <Text style={styles.projectSelectorAdd}>+ New Project</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.projectsRow}>
          {/* No project option */}
          <TouchableOpacity
            style={[
              styles.noProjectCard,
              !selectedProjectId && styles.noProjectCardSelected,
            ]}
            onPress={() => onSelectProject(null)}
          >
            <Text style={styles.noProjectIcon}>📋</Text>
            <Text style={styles.noProjectText}>No Project</Text>
          </TouchableOpacity>

          {/* Projects */}
          {projects.filter(p => p.isActive).map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isSelected={selectedProjectId === project.id}
              onPress={() => onSelectProject(project.id)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// Project Detail View
export function ProjectDetail({
  project,
  sessions,
  onEdit,
  onArchive,
}: {
  project: Project;
  sessions: TaggedSession[];
  onEdit: () => void;
  onArchive: () => void;
}) {
  const projectSessions = sessions.filter(s => s.projectId === project.id);
  const progress = project.goalMinutes
    ? Math.min(project.totalMinutes / project.goalMinutes, 1)
    : 0;

  return (
    <ScrollView style={styles.projectDetailContainer}>
      {/* Header */}
      <View style={styles.projectDetailHeader}>
        <View style={[styles.projectDetailIcon, { backgroundColor: `${project.color}15` }]}>
          <Text style={styles.projectDetailEmoji}>{project.icon}</Text>
        </View>
        <Text style={styles.projectDetailName}>{project.name}</Text>
        <View style={styles.projectDetailActions}>
          <TouchableOpacity style={styles.projectDetailAction} onPress={onEdit}>
            <Text style={styles.projectDetailActionText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.projectDetailAction} onPress={onArchive}>
            <Text style={[styles.projectDetailActionText, { color: COLORS.error }]}>Archive</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Progress */}
      {project.goalMinutes && (
        <View style={styles.projectProgressSection}>
          <View style={styles.projectProgressHeader}>
            <Text style={styles.projectProgressLabel}>Goal Progress</Text>
            <Text style={styles.projectProgressValue}>
              {project.totalMinutes}/{project.goalMinutes} min
            </Text>
          </View>
          <View style={styles.projectProgressBarBg}>
            <LinearGradient
              colors={[project.color, BRAND.pink]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.projectProgressBarFill, { width: `${progress * 100}%` }]}
            />
          </View>
        </View>
      )}

      {/* Stats */}
      <View style={styles.projectStatsGrid}>
        <View style={styles.projectStatCard}>
          <Text style={styles.projectStatValue}>
            {Math.round(project.totalMinutes / 60)}h {project.totalMinutes % 60}m
          </Text>
          <Text style={styles.projectStatLabel}>Total Time</Text>
        </View>
        <View style={styles.projectStatCard}>
          <Text style={styles.projectStatValue}>{project.sessionCount}</Text>
          <Text style={styles.projectStatLabel}>Sessions</Text>
        </View>
        <View style={styles.projectStatCard}>
          <Text style={styles.projectStatValue}>
            {project.sessionCount > 0
              ? Math.round(project.totalMinutes / project.sessionCount)
              : 0}m
          </Text>
          <Text style={styles.projectStatLabel}>Avg Session</Text>
        </View>
      </View>

      {/* Recent sessions */}
      <View style={styles.recentSessionsSection}>
        <Text style={styles.recentSessionsTitle}>Recent Sessions</Text>
        {projectSessions.slice(0, 5).map((session) => (
          <View key={session.id} style={styles.sessionItem}>
            <Text style={styles.sessionDate}>
              {session.date.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <Text style={styles.sessionDuration}>{session.duration} min</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// Category Analytics
export function CategoryAnalytics({
  sessions,
  tags,
}: {
  sessions: TaggedSession[];
  tags: Tag[];
}) {
  // Calculate time per tag
  const tagStats = tags.map(tag => {
    const tagSessions = sessions.filter(s => s.tags.includes(tag.id));
    const totalMinutes = tagSessions.reduce((sum, s) => sum + s.duration, 0);
    return {
      ...tag,
      totalMinutes,
      sessionCount: tagSessions.length,
    };
  }).filter(t => t.totalMinutes > 0).sort((a, b) => b.totalMinutes - a.totalMinutes);

  const totalMinutes = tagStats.reduce((sum, t) => sum + t.totalMinutes, 0);

  return (
    <View style={styles.analyticsContainer}>
      <Text style={styles.analyticsTitle}>Time by Category</Text>

      {tagStats.length === 0 ? (
        <View style={styles.emptyAnalytics}>
          <Text style={styles.emptyAnalyticsText}>No tagged sessions yet</Text>
        </View>
      ) : (
        <>
          {/* Bar chart */}
          <View style={styles.analyticsChart}>
            {tagStats.slice(0, 5).map((tag) => {
              const percentage = (tag.totalMinutes / totalMinutes) * 100;
              return (
                <View key={tag.id} style={styles.analyticsBar}>
                  <View style={styles.analyticsBarLabel}>
                    <Text style={styles.analyticsBarIcon}>{tag.icon}</Text>
                    <Text style={styles.analyticsBarName}>{tag.name}</Text>
                  </View>
                  <View style={styles.analyticsBarBg}>
                    <View style={[
                      styles.analyticsBarFill,
                      { width: `${percentage}%`, backgroundColor: tag.color }
                    ]} />
                  </View>
                  <Text style={styles.analyticsBarValue}>
                    {Math.round(tag.totalMinutes / 60)}h {tag.totalMinutes % 60}m
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Summary */}
          <View style={styles.analyticsSummary}>
            <Text style={styles.analyticsSummaryText}>
              {tagStats.length} categories • {Math.round(totalMinutes / 60)}h {totalMinutes % 60}m total
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

// Session Tag Widget (for starting a session)
export function SessionTagWidget({
  selectedTags,
  selectedProject,
  onEditTags,
  onEditProject,
}: {
  selectedTags: Tag[];
  selectedProject: Project | null;
  onEditTags: () => void;
  onEditProject: () => void;
}) {
  return (
    <View style={styles.tagWidgetContainer}>
      {/* Project */}
      <TouchableOpacity style={styles.tagWidgetProject} onPress={onEditProject}>
        {selectedProject ? (
          <>
            <View style={[styles.tagWidgetProjectIcon, { backgroundColor: `${selectedProject.color}15` }]}>
              <Text>{selectedProject.icon}</Text>
            </View>
            <Text style={styles.tagWidgetProjectName}>{selectedProject.name}</Text>
          </>
        ) : (
          <>
            <Text style={styles.tagWidgetProjectIcon}>📋</Text>
            <Text style={styles.tagWidgetProjectPlaceholder}>Add project</Text>
          </>
        )}
        <Text style={styles.tagWidgetChevron}>›</Text>
      </TouchableOpacity>

      {/* Tags */}
      <TouchableOpacity style={styles.tagWidgetTags} onPress={onEditTags}>
        {selectedTags.length > 0 ? (
          <View style={styles.tagWidgetTagsRow}>
            {selectedTags.slice(0, 3).map(tag => (
              <View key={tag.id} style={[styles.tagWidgetTag, { backgroundColor: `${tag.color}15` }]}>
                <Text style={{ fontSize: 12 }}>{tag.icon}</Text>
                <Text style={[styles.tagWidgetTagText, { color: tag.color }]}>{tag.name}</Text>
              </View>
            ))}
            {selectedTags.length > 3 && (
              <Text style={styles.tagWidgetMore}>+{selectedTags.length - 3}</Text>
            )}
          </View>
        ) : (
          <Text style={styles.tagWidgetPlaceholder}>+ Add tags</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  // Tag pill
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.full,
    gap: 6,
  },
  tagPillText: {
    fontWeight: '600',
  },

  // Tag selector
  tagSelectorContainer: {
    marginBottom: SPACING.lg,
  },
  tagSelectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  createTagButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.divider,
    borderStyle: 'dashed',
    gap: 4,
  },
  createTagIcon: {
    fontSize: 16,
    color: COLORS.textTertiary,
  },
  createTagText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },

  // Create tag form
  createTagForm: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  createTagFormTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  createTagInput: {
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 15,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  createTagLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  colorOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: { elevation: 4 },
    }),
  },
  iconOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  iconOption: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOptionSelected: {
    backgroundColor: BRAND.blue,
  },
  iconOptionText: {
    fontSize: 20,
  },
  createTagActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.subtle,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  createButton: {
    flex: 2,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Project selector
  projectSelectorContainer: {
    marginBottom: SPACING.lg,
  },
  projectSelectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  projectSelectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  projectSelectorAdd: {
    fontSize: 13,
    fontWeight: '600',
    color: BRAND.blue,
  },
  projectsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  noProjectCard: {
    width: 100,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  noProjectCardSelected: {
    borderColor: COLORS.textTertiary,
  },
  noProjectIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  noProjectText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Project card
  projectCard: {
    width: 160,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.divider,
  },
  projectIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  projectEmoji: {
    fontSize: 20,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  projectStats: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  projectProgress: {
    marginTop: SPACING.sm,
  },
  projectProgressBg: {
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  projectProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  projectProgressText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textAlign: 'right',
  },
  selectedIndicator: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedIndicatorText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Project detail
  projectDetailContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  projectDetailHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  projectDetailIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  projectDetailEmoji: {
    fontSize: 40,
  },
  projectDetailName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  projectDetailActions: {
    flexDirection: 'row',
    gap: SPACING.lg,
  },
  projectDetailAction: {
    paddingVertical: SPACING.sm,
  },
  projectDetailActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: BRAND.blue,
  },
  projectProgressSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  projectProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  projectProgressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  projectProgressValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  projectProgressBarBg: {
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  projectProgressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  projectStatsGrid: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  projectStatCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  projectStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: BRAND.blue,
  },
  projectStatLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  recentSessionsSection: {
    paddingHorizontal: SPACING.lg,
  },
  recentSessionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  sessionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  sessionDate: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  sessionDuration: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  // Analytics
  analyticsContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  analyticsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
  },
  emptyAnalytics: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyAnalyticsText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  analyticsChart: {
    gap: SPACING.md,
  },
  analyticsBar: {
    gap: SPACING.xs,
  },
  analyticsBarLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  analyticsBarIcon: {
    fontSize: 14,
  },
  analyticsBarName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  analyticsBarBg: {
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  analyticsBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  analyticsBarValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textAlign: 'right',
  },
  analyticsSummary: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  analyticsSummaryText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    textAlign: 'center',
  },

  // Widget
  tagWidgetContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: 'hidden',
  },
  tagWidgetProject: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    gap: SPACING.sm,
  },
  tagWidgetProjectIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagWidgetProjectName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  tagWidgetProjectPlaceholder: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  tagWidgetChevron: {
    fontSize: 18,
    color: COLORS.textTertiary,
  },
  tagWidgetTags: {
    padding: SPACING.md,
  },
  tagWidgetTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  tagWidgetTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  tagWidgetTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  tagWidgetMore: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tagWidgetPlaceholder: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
});

export default TagSelector;
