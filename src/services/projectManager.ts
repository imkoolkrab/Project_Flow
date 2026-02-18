/**
 * Project Manager - Project and task tagging system
 *
 * Organize focus sessions by projects and tags
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session } from '../types';

export interface Tag {
  id: string;
  name: string;
  color: string;
  icon?: string;
  usageCount: number;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  tags: string[]; // tag IDs
  goalMinutes?: number; // daily or weekly goal
  totalMinutes: number;
  sessionCount: number;
  createdAt: number;
  archived: boolean;
}

export interface TaggedSession extends Session {
  projectId?: string;
  tags: string[];
}

export interface ProjectStats {
  project: Project;
  todayMinutes: number;
  weekMinutes: number;
  monthMinutes: number;
  totalSessions: number;
  completionRate: number;
  avgSessionLength: number;
  trend: 'up' | 'down' | 'stable';
}

// Predefined tags
export const DEFAULT_TAGS: Tag[] = [
  { id: 'work', name: 'Work', color: '#007AFF', icon: '💼', usageCount: 0 },
  { id: 'study', name: 'Study', color: '#34C759', icon: '📚', usageCount: 0 },
  { id: 'personal', name: 'Personal', color: '#FF9500', icon: '🏠', usageCount: 0 },
  { id: 'creative', name: 'Creative', color: '#AF52DE', icon: '🎨', usageCount: 0 },
  { id: 'coding', name: 'Coding', color: '#5AC8FA', icon: '💻', usageCount: 0 },
  { id: 'writing', name: 'Writing', color: '#FF2D55', icon: '✍️', usageCount: 0 },
  { id: 'reading', name: 'Reading', color: '#5856D6', icon: '📖', usageCount: 0 },
  { id: 'meeting', name: 'Meeting', color: '#FF3B30', icon: '👥', usageCount: 0 },
  { id: 'planning', name: 'Planning', color: '#FFCC00', icon: '📋', usageCount: 0 },
  { id: 'research', name: 'Research', color: '#00C7BE', icon: '🔍', usageCount: 0 },
];

export class ProjectManager {
  /**
   * Create a new project
   */
  static createProject(
    name: string,
    description: string,
    color: string,
    icon: string,
    goalMinutes?: number
  ): Project {
    return {
      id: `project_${Date.now()}`,
      name,
      description,
      color,
      icon,
      tags: [],
      goalMinutes,
      totalMinutes: 0,
      sessionCount: 0,
      createdAt: Date.now(),
      archived: false,
    };
  }

  /**
   * Create a custom tag
   */
  static createTag(name: string, color: string, icon?: string): Tag {
    return {
      id: `tag_${Date.now()}_${name.toLowerCase().replace(/\s+/g, '-')}`,
      name,
      color,
      icon,
      usageCount: 0,
    };
  }

  /**
   * Get project statistics
   */
  static getProjectStats(project: Project, sessions: TaggedSession[]): ProjectStats {
    const projectSessions = sessions.filter((s) => s.projectId === project.id);

    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;
    const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const oneMonthAgo = now - 30 * 24 * 60 * 60 * 1000;

    const todayMinutes = projectSessions
      .filter((s) => s.startTime >= oneDayAgo)
      .reduce((sum, s) => sum + (s.duration || 0), 0);

    const weekMinutes = projectSessions
      .filter((s) => s.startTime >= oneWeekAgo)
      .reduce((sum, s) => sum + (s.duration || 0), 0);

    const monthMinutes = projectSessions
      .filter((s) => s.startTime >= oneMonthAgo)
      .reduce((sum, s) => sum + (s.duration || 0), 0);

    const completedSessions = projectSessions.filter((s) => s.completed);
    const completionRate = projectSessions.length > 0
      ? (completedSessions.length / projectSessions.length) * 100
      : 0;

    const avgSessionLength = projectSessions.length > 0
      ? projectSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / projectSessions.length
      : 0;

    // Calculate trend (compare this week vs last week)
    const twoWeeksAgo = now - 14 * 24 * 60 * 60 * 1000;
    const lastWeekMinutes = projectSessions
      .filter((s) => s.startTime >= twoWeeksAgo && s.startTime < oneWeekAgo)
      .reduce((sum, s) => sum + (s.duration || 0), 0);

    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (weekMinutes > lastWeekMinutes * 1.1) trend = 'up';
    else if (weekMinutes < lastWeekMinutes * 0.9) trend = 'down';

    return {
      project,
      todayMinutes,
      weekMinutes,
      monthMinutes,
      totalSessions: projectSessions.length,
      completionRate: Math.round(completionRate),
      avgSessionLength: Math.round(avgSessionLength),
      trend,
    };
  }

  /**
   * Get all project stats
   */
  static getAllProjectStats(projects: Project[], sessions: TaggedSession[]): ProjectStats[] {
    return projects
      .filter((p) => !p.archived)
      .map((project) => this.getProjectStats(project, sessions))
      .sort((a, b) => b.weekMinutes - a.weekMinutes);
  }

  /**
   * Get tag usage statistics
   */
  static getTagStats(tags: Tag[], sessions: TaggedSession[]) {
    const tagUsage = new Map<string, number>();

    sessions.forEach((session) => {
      session.tags?.forEach((tagId) => {
        tagUsage.set(tagId, (tagUsage.get(tagId) || 0) + (session.duration || 0));
      });
    });

    return tags.map((tag) => ({
      tag,
      totalMinutes: tagUsage.get(tag.id) || 0,
      sessionCount: sessions.filter((s) => s.tags?.includes(tag.id)).length,
    })).sort((a, b) => b.totalMinutes - a.totalMinutes);
  }

  /**
   * Get time distribution by project (for charts)
   */
  static getTimeDistribution(projects: Project[], sessions: TaggedSession[]) {
    const distribution = projects.map((project) => {
      const projectMinutes = sessions
        .filter((s) => s.projectId === project.id)
        .reduce((sum, s) => sum + (s.duration || 0), 0);

      return {
        projectId: project.id,
        projectName: project.name,
        color: project.color,
        minutes: projectMinutes,
      };
    });

    const totalMinutes = distribution.reduce((sum, d) => sum + d.minutes, 0);

    return distribution.map((d) => ({
      ...d,
      percentage: totalMinutes > 0 ? (d.minutes / totalMinutes) * 100 : 0,
    }));
  }

  /**
   * Search projects and tags
   */
  static searchProjects(projects: Project[], query: string): Project[] {
    const lowerQuery = query.toLowerCase();
    return projects.filter(
      (p) =>
        !p.archived &&
        (p.name.toLowerCase().includes(lowerQuery) ||
          p.description?.toLowerCase().includes(lowerQuery))
    );
  }

  static searchTags(tags: Tag[], query: string): Tag[] {
    const lowerQuery = query.toLowerCase();
    return tags.filter((t) => t.name.toLowerCase().includes(lowerQuery));
  }

  /**
   * Persistence
   */
  static async saveProjects(projects: Project[]) {
    try {
      await AsyncStorage.setItem('projects', JSON.stringify(projects));
    } catch (error) {
      console.error('Failed to save projects:', error);
    }
  }

  static async loadProjects(): Promise<Project[]> {
    try {
      const data = await AsyncStorage.getItem('projects');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load projects:', error);
      return [];
    }
  }

  static async saveTags(tags: Tag[]) {
    try {
      await AsyncStorage.setItem('tags', JSON.stringify(tags));
    } catch (error) {
      console.error('Failed to save tags:', error);
    }
  }

  static async loadTags(): Promise<Tag[]> {
    try {
      const data = await AsyncStorage.getItem('tags');
      return data ? JSON.parse(data) : DEFAULT_TAGS;
    } catch (error) {
      console.error('Failed to load tags:', error);
      return DEFAULT_TAGS;
    }
  }

  /**
   * Update project totals from sessions
   */
  static updateProjectTotals(projects: Project[], sessions: TaggedSession[]): Project[] {
    return projects.map((project) => {
      const projectSessions = sessions.filter((s) => s.projectId === project.id);
      const totalMinutes = projectSessions.reduce((sum, s) => sum + (s.duration || 0), 0);

      return {
        ...project,
        totalMinutes,
        sessionCount: projectSessions.length,
      };
    });
  }

  /**
   * Archive/unarchive project
   */
  static toggleArchiveProject(project: Project): Project {
    return {
      ...project,
      archived: !project.archived,
    };
  }
}
