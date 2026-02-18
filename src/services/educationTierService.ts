/**
 * Education Tier Service
 *
 * Features:
 * - Student verification and discounts
 * - Classroom mode for teachers
 * - Teacher dashboard
 * - Group study sessions
 * - Academic calendar integration
 * - Study-specific features (exam mode, assignment tracking)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type EducationRole = 'student' | 'teacher' | 'administrator';

export type InstitutionType =
  | 'high_school'
  | 'college'
  | 'university'
  | 'graduate_school'
  | 'vocational'
  | 'online_learning'
  | 'other';

export interface EducationProfile {
  id: string;
  userId: string;
  role: EducationRole;
  isVerified: boolean;
  verificationMethod?: VerificationMethod;
  verifiedAt?: number;
  institution?: Institution;
  enrollmentStatus: EnrollmentStatus;
  academicYear?: string;
  major?: string;
  graduationYear?: number;
  discountApplied: boolean;
  discountPercent: number;
  expiresAt?: number;
}

export type VerificationMethod =
  | 'email_domain' // .edu email
  | 'student_id' // Manual ID upload
  | 'unidays' // UniDays integration
  | 'student_beans' // Student Beans
  | 'sheerid' // SheerID verification
  | 'manual'; // Admin approval

export type EnrollmentStatus =
  | 'full_time'
  | 'part_time'
  | 'graduate'
  | 'faculty'
  | 'staff'
  | 'alumni';

export interface Institution {
  id: string;
  name: string;
  type: InstitutionType;
  country: string;
  emailDomains: string[];
  logoUrl?: string;
  isPartner: boolean;
  partnerDiscount?: number;
}

export interface Classroom {
  id: string;
  name: string;
  teacherId: string;
  teacherName: string;
  institution?: Institution;
  subject?: string;
  code: string; // Join code
  students: ClassroomStudent[];
  settings: ClassroomSettings;
  createdAt: number;
  isActive: boolean;
}

export interface ClassroomStudent {
  userId: string;
  displayName: string;
  joinedAt: number;
  totalFocusMinutes: number;
  currentStreak: number;
  lastActive?: number;
  isOnline: boolean;
}

export interface ClassroomSettings {
  allowStudentToStudent: boolean;
  showLeaderboard: boolean;
  showIndividualStats: boolean;
  requireFocusGoal: boolean;
  dailyGoalMinutes: number;
  weeklyGoalMinutes: number;
  enableExamMode: boolean;
  examModeRestrictions: string[];
  enableAssignments: boolean;
  notifyOnStudentActivity: boolean;
}

export interface StudySession {
  id: string;
  classroomId?: string;
  hostId: string;
  name: string;
  subject?: string;
  startTime: number;
  endTime?: number;
  duration: number; // planned minutes
  participants: StudyParticipant[];
  type: 'solo' | 'group' | 'class';
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  settings: {
    enableChat: boolean;
    enableVideo: boolean;
    syncBreaks: boolean;
    pomodoroMode: boolean;
  };
}

export interface StudyParticipant {
  userId: string;
  displayName: string;
  joinedAt?: number;
  focusMinutes: number;
  focusScore?: number;
  status: 'invited' | 'joined' | 'focusing' | 'break' | 'left';
}

export interface Assignment {
  id: string;
  classroomId: string;
  title: string;
  description?: string;
  subject?: string;
  dueDate: number;
  estimatedMinutes: number;
  focusGoalMinutes: number;
  status: 'active' | 'completed' | 'overdue';
  studentProgress: AssignmentProgress[];
  createdAt: number;
}

export interface AssignmentProgress {
  userId: string;
  focusMinutes: number;
  sessionsCompleted: number;
  lastSessionAt?: number;
  status: 'not_started' | 'in_progress' | 'completed';
  completedAt?: number;
}

export interface ExamModeConfig {
  name: string;
  startDate: number;
  endDate: number;
  restrictions: ExamRestriction[];
  remindersBefore: number[]; // minutes before to send reminders
  autoEnableMinutesBefore: number;
  focusGoalMinutes: number;
}

export type ExamRestriction =
  | 'block_social_media'
  | 'block_entertainment'
  | 'block_messaging'
  | 'strict_dnd'
  | 'disable_notifications'
  | 'extended_sessions'
  | 'mandatory_breaks';

export interface TeacherDashboard {
  classroomId: string;
  overview: ClassroomOverview;
  studentStats: StudentStat[];
  recentActivity: ActivityItem[];
  insights: TeacherInsight[];
}

export interface ClassroomOverview {
  totalStudents: number;
  activeStudents: number;
  totalFocusMinutes: number;
  averageStreak: number;
  completionRate: number;
  topPerformer?: string;
  needsAttention: string[];
}

export interface StudentStat {
  userId: string;
  displayName: string;
  totalMinutes: number;
  weeklyMinutes: number;
  currentStreak: number;
  averageFocusScore: number;
  lastActive?: number;
  rank: number;
  trend: 'up' | 'down' | 'stable';
}

export interface ActivityItem {
  id: string;
  userId: string;
  displayName: string;
  type: 'session_completed' | 'streak_milestone' | 'goal_achieved' | 'assignment_progress';
  description: string;
  timestamp: number;
}

export interface TeacherInsight {
  type: 'engagement' | 'performance' | 'suggestion';
  title: string;
  description: string;
  actionable: boolean;
  action?: {
    label: string;
    type: string;
  };
}

// Education discount tiers
export const EDUCATION_DISCOUNTS = {
  student: {
    percent: 50,
    duration: 12, // months
    features: ['all_premium', 'study_features'],
  },
  teacher: {
    percent: 30,
    duration: 12,
    features: ['all_premium', 'classroom_mode', 'dashboard'],
  },
  institution: {
    percent: 40,
    minSeats: 50,
    features: ['all_premium', 'admin_dashboard', 'sso', 'analytics'],
  },
};

// Known .edu domains for quick verification
const KNOWN_EDU_DOMAINS = [
  '.edu',
  '.edu.au',
  '.edu.uk',
  '.ac.uk',
  '.edu.cn',
  '.edu.in',
  '.edu.sg',
  '.edu.jp',
  '.edu.br',
  '.edu.mx',
];

export class EducationTierService {
  private static PROFILE_KEY = 'educationProfile';
  private static CLASSROOMS_KEY = 'classrooms';
  private static ASSIGNMENTS_KEY = 'assignments';
  private static SESSIONS_KEY = 'studySessions';

  /**
   * Get education profile
   */
  static async getProfile(): Promise<EducationProfile | null> {
    try {
      const data = await AsyncStorage.getItem(this.PROFILE_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  /**
   * Check if email is educational
   */
  static isEducationalEmail(email: string): boolean {
    const domain = email.toLowerCase().split('@')[1];
    return KNOWN_EDU_DOMAINS.some(edu => domain?.endsWith(edu));
  }

  /**
   * Start verification process
   */
  static async startVerification(
    email: string,
    role: EducationRole,
    institution?: Partial<Institution>
  ): Promise<{
    success: boolean;
    method: VerificationMethod;
    message: string;
  }> {
    // Check email domain first
    if (this.isEducationalEmail(email)) {
      // Quick verification via email
      const profile = await this.createProfile({
        role,
        verificationMethod: 'email_domain',
        institution: institution as Institution,
      });

      return {
        success: true,
        method: 'email_domain',
        message: 'Verification email sent. Check your inbox to confirm.',
      };
    }

    // Fall back to third-party verification
    return {
      success: false,
      method: 'sheerid',
      message: 'Please verify through our student verification partner.',
    };
  }

  /**
   * Complete verification
   */
  static async completeVerification(
    verificationToken: string
  ): Promise<EducationProfile | null> {
    // In production, verify token with backend
    const profile = await this.getProfile();
    if (!profile) return null;

    profile.isVerified = true;
    profile.verifiedAt = Date.now();
    profile.discountApplied = true;
    profile.discountPercent = EDUCATION_DISCOUNTS[profile.role]?.percent || 50;
    profile.expiresAt = Date.now() + 365 * 24 * 60 * 60 * 1000; // 1 year

    await AsyncStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
    return profile;
  }

  /**
   * Create classroom (teacher only)
   */
  static async createClassroom(
    name: string,
    subject?: string,
    settings?: Partial<ClassroomSettings>
  ): Promise<Classroom> {
    const profile = await this.getProfile();
    if (!profile || profile.role !== 'teacher') {
      throw new Error('Only teachers can create classrooms');
    }

    const classrooms = await this.getClassrooms();
    const code = this.generateClassroomCode();

    const classroom: Classroom = {
      id: `class_${Date.now()}`,
      name,
      teacherId: profile.userId,
      teacherName: 'Teacher', // In production, get from user profile
      institution: profile.institution,
      subject,
      code,
      students: [],
      settings: {
        allowStudentToStudent: true,
        showLeaderboard: true,
        showIndividualStats: true,
        requireFocusGoal: true,
        dailyGoalMinutes: 60,
        weeklyGoalMinutes: 300,
        enableExamMode: false,
        examModeRestrictions: [],
        enableAssignments: true,
        notifyOnStudentActivity: true,
        ...settings,
      },
      createdAt: Date.now(),
      isActive: true,
    };

    classrooms.push(classroom);
    await AsyncStorage.setItem(this.CLASSROOMS_KEY, JSON.stringify(classrooms));

    return classroom;
  }

  /**
   * Join classroom (student)
   */
  static async joinClassroom(code: string): Promise<Classroom | null> {
    const profile = await this.getProfile();
    if (!profile) throw new Error('Education profile required');

    const classrooms = await this.getClassrooms();
    const classroom = classrooms.find(c => c.code === code.toUpperCase() && c.isActive);

    if (!classroom) return null;

    // Check if already joined
    if (classroom.students.some(s => s.userId === profile.userId)) {
      return classroom;
    }

    classroom.students.push({
      userId: profile.userId,
      displayName: 'Student', // In production, get from user profile
      joinedAt: Date.now(),
      totalFocusMinutes: 0,
      currentStreak: 0,
      isOnline: false,
    });

    await AsyncStorage.setItem(this.CLASSROOMS_KEY, JSON.stringify(classrooms));
    return classroom;
  }

  /**
   * Leave classroom
   */
  static async leaveClassroom(classroomId: string): Promise<boolean> {
    const profile = await this.getProfile();
    if (!profile) return false;

    const classrooms = await this.getClassrooms();
    const classroom = classrooms.find(c => c.id === classroomId);

    if (!classroom) return false;

    classroom.students = classroom.students.filter(s => s.userId !== profile.userId);
    await AsyncStorage.setItem(this.CLASSROOMS_KEY, JSON.stringify(classrooms));

    return true;
  }

  /**
   * Get teacher dashboard
   */
  static async getTeacherDashboard(
    classroomId: string
  ): Promise<TeacherDashboard | null> {
    const classroom = await this.getClassroom(classroomId);
    if (!classroom) return null;

    // Calculate overview
    const activeStudents = classroom.students.filter(
      s => s.lastActive && s.lastActive > Date.now() - 7 * 24 * 60 * 60 * 1000
    );

    const totalMinutes = classroom.students.reduce(
      (sum, s) => sum + s.totalFocusMinutes,
      0
    );

    const avgStreak = classroom.students.length > 0
      ? classroom.students.reduce((sum, s) => sum + s.currentStreak, 0) / classroom.students.length
      : 0;

    // Find top performer
    const topStudent = [...classroom.students].sort(
      (a, b) => b.totalFocusMinutes - a.totalFocusMinutes
    )[0];

    // Find students needing attention (no activity in 3 days)
    const needsAttention = classroom.students
      .filter(s => !s.lastActive || s.lastActive < Date.now() - 3 * 24 * 60 * 60 * 1000)
      .map(s => s.displayName);

    // Generate student stats
    const studentStats: StudentStat[] = classroom.students
      .map((s, i) => ({
        userId: s.userId,
        displayName: s.displayName,
        totalMinutes: s.totalFocusMinutes,
        weeklyMinutes: Math.round(s.totalFocusMinutes * 0.3), // Simplified
        currentStreak: s.currentStreak,
        averageFocusScore: 70 + Math.random() * 20, // In production, calculate
        lastActive: s.lastActive,
        rank: i + 1,
        trend: 'stable' as const,
      }))
      .sort((a, b) => b.totalMinutes - a.totalMinutes)
      .map((s, i) => ({ ...s, rank: i + 1 }));

    // Generate insights
    const insights: TeacherInsight[] = [];

    if (activeStudents.length < classroom.students.length * 0.7) {
      insights.push({
        type: 'engagement',
        title: 'Low Engagement',
        description: `Only ${Math.round((activeStudents.length / classroom.students.length) * 100)}% of students were active this week.`,
        actionable: true,
        action: {
          label: 'Send Reminder',
          type: 'send_notification',
        },
      });
    }

    if (avgStreak < 3) {
      insights.push({
        type: 'suggestion',
        title: 'Boost Streaks',
        description: 'Consider creating a group challenge to encourage daily focus habits.',
        actionable: true,
        action: {
          label: 'Create Challenge',
          type: 'create_challenge',
        },
      });
    }

    return {
      classroomId,
      overview: {
        totalStudents: classroom.students.length,
        activeStudents: activeStudents.length,
        totalFocusMinutes: totalMinutes,
        averageStreak: Math.round(avgStreak * 10) / 10,
        completionRate: 75, // In production, calculate from assignments
        topPerformer: topStudent?.displayName,
        needsAttention,
      },
      studentStats,
      recentActivity: [], // In production, fetch from activity log
      insights,
    };
  }

  /**
   * Create assignment
   */
  static async createAssignment(
    classroomId: string,
    assignment: Omit<Assignment, 'id' | 'studentProgress' | 'createdAt' | 'status'>
  ): Promise<Assignment> {
    const classroom = await this.getClassroom(classroomId);
    if (!classroom) throw new Error('Classroom not found');

    const data = await AsyncStorage.getItem(this.ASSIGNMENTS_KEY);
    const assignments: Assignment[] = data ? JSON.parse(data) : [];

    const newAssignment: Assignment = {
      ...assignment,
      id: `assign_${Date.now()}`,
      classroomId,
      status: 'active',
      studentProgress: classroom.students.map(s => ({
        userId: s.userId,
        focusMinutes: 0,
        sessionsCompleted: 0,
        status: 'not_started',
      })),
      createdAt: Date.now(),
    };

    assignments.push(newAssignment);
    await AsyncStorage.setItem(this.ASSIGNMENTS_KEY, JSON.stringify(assignments));

    return newAssignment;
  }

  /**
   * Get assignments for classroom or student
   */
  static async getAssignments(classroomId?: string): Promise<Assignment[]> {
    const data = await AsyncStorage.getItem(this.ASSIGNMENTS_KEY);
    const assignments: Assignment[] = data ? JSON.parse(data) : [];

    if (classroomId) {
      return assignments.filter(a => a.classroomId === classroomId);
    }

    return assignments;
  }

  /**
   * Update assignment progress
   */
  static async updateAssignmentProgress(
    assignmentId: string,
    userId: string,
    focusMinutes: number
  ): Promise<void> {
    const data = await AsyncStorage.getItem(this.ASSIGNMENTS_KEY);
    const assignments: Assignment[] = data ? JSON.parse(data) : [];

    const assignment = assignments.find(a => a.id === assignmentId);
    if (!assignment) return;

    const progress = assignment.studentProgress.find(p => p.userId === userId);
    if (!progress) return;

    progress.focusMinutes += focusMinutes;
    progress.sessionsCompleted += 1;
    progress.lastSessionAt = Date.now();

    if (progress.focusMinutes >= assignment.focusGoalMinutes) {
      progress.status = 'completed';
      progress.completedAt = Date.now();
    } else {
      progress.status = 'in_progress';
    }

    await AsyncStorage.setItem(this.ASSIGNMENTS_KEY, JSON.stringify(assignments));
  }

  /**
   * Start group study session
   */
  static async startStudySession(
    name: string,
    classroomId?: string,
    settings?: Partial<StudySession['settings']>
  ): Promise<StudySession> {
    const profile = await this.getProfile();
    if (!profile) throw new Error('Education profile required');

    const data = await AsyncStorage.getItem(this.SESSIONS_KEY);
    const sessions: StudySession[] = data ? JSON.parse(data) : [];

    const session: StudySession = {
      id: `study_${Date.now()}`,
      classroomId,
      hostId: profile.userId,
      name,
      startTime: Date.now(),
      duration: 60, // Default 1 hour
      participants: [
        {
          userId: profile.userId,
          displayName: 'Host',
          joinedAt: Date.now(),
          focusMinutes: 0,
          status: 'joined',
        },
      ],
      type: classroomId ? 'class' : 'group',
      status: 'active',
      settings: {
        enableChat: true,
        enableVideo: false,
        syncBreaks: true,
        pomodoroMode: true,
        ...settings,
      },
    };

    sessions.push(session);
    await AsyncStorage.setItem(this.SESSIONS_KEY, JSON.stringify(sessions));

    return session;
  }

  /**
   * Join study session
   */
  static async joinStudySession(sessionId: string): Promise<StudySession | null> {
    const profile = await this.getProfile();
    if (!profile) throw new Error('Education profile required');

    const data = await AsyncStorage.getItem(this.SESSIONS_KEY);
    const sessions: StudySession[] = data ? JSON.parse(data) : [];

    const session = sessions.find(s => s.id === sessionId && s.status === 'active');
    if (!session) return null;

    if (!session.participants.some(p => p.userId === profile.userId)) {
      session.participants.push({
        userId: profile.userId,
        displayName: 'Student',
        joinedAt: Date.now(),
        focusMinutes: 0,
        status: 'joined',
      });
    }

    await AsyncStorage.setItem(this.SESSIONS_KEY, JSON.stringify(sessions));
    return session;
  }

  /**
   * Enable exam mode
   */
  static async enableExamMode(config: ExamModeConfig): Promise<void> {
    // In production, schedule this with notification service
    console.log(`[Education] Exam mode scheduled: ${config.name}`);
    console.log(`  - Starts: ${new Date(config.startDate).toISOString()}`);
    console.log(`  - Ends: ${new Date(config.endDate).toISOString()}`);
    console.log(`  - Restrictions: ${config.restrictions.join(', ')}`);

    // Store config
    await AsyncStorage.setItem('examModeConfig', JSON.stringify(config));
  }

  /**
   * Get study features for students
   */
  static getStudentFeatures(): {
    name: string;
    description: string;
    icon: string;
  }[] {
    return [
      {
        name: 'Pomodoro Study',
        description: '25-5 study cycles optimized for learning',
        icon: '📚',
      },
      {
        name: 'Exam Mode',
        description: 'Strict focus mode for test prep',
        icon: '📝',
      },
      {
        name: 'Study Groups',
        description: 'Focus together with classmates',
        icon: '👥',
      },
      {
        name: 'Assignment Tracker',
        description: 'Track focus time per assignment',
        icon: '✅',
      },
      {
        name: 'Subject Tags',
        description: 'Categorize sessions by subject',
        icon: '🏷️',
      },
      {
        name: 'Academic Calendar',
        description: 'Sync with school schedule',
        icon: '📅',
      },
    ];
  }

  // Private helpers

  private static async createProfile(
    config: Partial<EducationProfile>
  ): Promise<EducationProfile> {
    const profile: EducationProfile = {
      id: `edu_${Date.now()}`,
      userId: 'current_user',
      role: config.role || 'student',
      isVerified: false,
      verificationMethod: config.verificationMethod,
      institution: config.institution,
      enrollmentStatus: 'full_time',
      discountApplied: false,
      discountPercent: 0,
    };

    await AsyncStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
    return profile;
  }

  private static async getClassrooms(): Promise<Classroom[]> {
    try {
      const data = await AsyncStorage.getItem(this.CLASSROOMS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static async getClassroom(id: string): Promise<Classroom | null> {
    const classrooms = await this.getClassrooms();
    return classrooms.find(c => c.id === id) || null;
  }

  private static generateClassroomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}
