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
  KeyboardAvoidingView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

/**
 * Focus Journal Component
 *
 * Post-session reflection with:
 * - Mood tracking (before/after)
 * - What went well / what could improve
 * - Gratitude entries
 * - AI-generated insights
 * - Weekly journal summaries
 */

export type Mood = 'great' | 'good' | 'okay' | 'low' | 'stressed';

export interface JournalEntry {
  id: string;
  sessionId: string;
  date: Date;
  moodBefore: Mood;
  moodAfter: Mood;
  wentWell: string;
  couldImprove: string;
  gratitude: string;
  freeNote: string;
  tags: string[];
  rating: number;
}

export interface JournalPrompt {
  id: string;
  category: 'reflection' | 'gratitude' | 'growth' | 'intention';
  question: string;
  icon: string;
}

// Mood configurations
const MOOD_CONFIG: Record<Mood, { emoji: string; label: string; color: string }> = {
  great: { emoji: '😄', label: 'Great', color: '#22C55E' },
  good: { emoji: '🙂', label: 'Good', color: '#84CC16' },
  okay: { emoji: '😐', label: 'Okay', color: '#F59E0B' },
  low: { emoji: '😔', label: 'Low', color: '#EF4444' },
  stressed: { emoji: '😰', label: 'Stressed', color: '#8B5CF6' },
};

// Journal prompts
const JOURNAL_PROMPTS: JournalPrompt[] = [
  { id: 'p1', category: 'reflection', question: 'What helped you stay focused today?', icon: '🎯' },
  { id: 'p2', category: 'reflection', question: 'What was your biggest distraction?', icon: '🔔' },
  { id: 'p3', category: 'gratitude', question: 'What are you grateful for right now?', icon: '🙏' },
  { id: 'p4', category: 'gratitude', question: 'Who supported you today?', icon: '💝' },
  { id: 'p5', category: 'growth', question: 'What did you learn during this session?', icon: '📚' },
  { id: 'p6', category: 'growth', question: 'How can you improve tomorrow?', icon: '📈' },
  { id: 'p7', category: 'intention', question: 'What\'s your intention for the rest of the day?', icon: '✨' },
  { id: 'p8', category: 'intention', question: 'What small win are you celebrating?', icon: '🎉' },
];

// Mood Selector Component
function MoodSelector({
  selected,
  onSelect,
  label,
}: {
  selected: Mood | null;
  onSelect: (mood: Mood) => void;
  label: string;
}) {
  return (
    <View style={styles.moodSelector}>
      <Text style={styles.moodLabel}>{label}</Text>
      <View style={styles.moodOptions}>
        {(Object.keys(MOOD_CONFIG) as Mood[]).map((mood) => {
          const config = MOOD_CONFIG[mood];
          const isSelected = selected === mood;
          return (
            <TouchableOpacity
              key={mood}
              style={[
                styles.moodOption,
                isSelected && { backgroundColor: `${config.color}20`, borderColor: config.color },
              ]}
              onPress={() => onSelect(mood)}
            >
              <Text style={styles.moodEmoji}>{config.emoji}</Text>
              <Text style={[
                styles.moodText,
                isSelected && { color: config.color, fontWeight: '700' },
              ]}>
                {config.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// Rating Stars Component
function RatingStars({
  rating,
  onRate,
}: {
  rating: number;
  onRate: (rating: number) => void;
}) {
  return (
    <View style={styles.ratingContainer}>
      <Text style={styles.ratingLabel}>Session Rating</Text>
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => onRate(star)}>
            <Text style={[
              styles.star,
              star <= rating && styles.starFilled,
            ]}>
              {star <= rating ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// Prompt Card Component
function PromptCard({
  prompt,
  value,
  onChange,
  isExpanded,
  onToggle,
}: {
  prompt: JournalPrompt;
  value: string;
  onChange: (text: string) => void;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const heightAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(heightAnim, {
      toValue: isExpanded ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);

  return (
    <View style={styles.promptCard}>
      <TouchableOpacity
        style={styles.promptHeader}
        onPress={onToggle}
        activeOpacity={0.8}
      >
        <Text style={styles.promptIcon}>{prompt.icon}</Text>
        <Text style={styles.promptQuestion}>{prompt.question}</Text>
        <Text style={styles.promptChevron}>{isExpanded ? '▼' : '▶'}</Text>
      </TouchableOpacity>

      <Animated.View style={{
        maxHeight: heightAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 150],
        }),
        opacity: heightAnim,
        overflow: 'hidden',
      }}>
        <TextInput
          style={styles.promptInput}
          value={value}
          onChangeText={onChange}
          placeholder="Write your thoughts..."
          placeholderTextColor={COLORS.textTertiary}
          multiline
          numberOfLines={3}
        />
      </Animated.View>
    </View>
  );
}

// Post-Session Journal Entry Form
export function PostSessionJournal({
  sessionDuration,
  sessionType,
  onComplete,
  onSkip,
}: {
  sessionDuration: number;
  sessionType?: string;
  onComplete: (entry: Partial<JournalEntry>) => void;
  onSkip: () => void;
}) {
  const [step, setStep] = useState(0);
  const [moodBefore, setMoodBefore] = useState<Mood | null>(null);
  const [moodAfter, setMoodAfter] = useState<Mood | null>(null);
  const [rating, setRating] = useState(0);
  const [wentWell, setWentWell] = useState('');
  const [couldImprove, setCouldImprove] = useState('');
  const [gratitude, setGratitude] = useState('');
  const [freeNote, setFreeNote] = useState('');

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const steps = [
    { title: 'How do you feel?', subtitle: 'Compare before and after' },
    { title: 'Rate your session', subtitle: 'How focused were you?' },
    { title: 'Quick reflection', subtitle: 'What went well?' },
    { title: 'One more thing', subtitle: 'Any additional thoughts?' },
  ];

  const nextStep = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();

    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete({
        moodBefore: moodBefore!,
        moodAfter: moodAfter!,
        rating,
        wentWell,
        couldImprove,
        gratitude,
        freeNote,
        date: new Date(),
      });
    }
  };

  const canProceed = () => {
    switch (step) {
      case 0: return moodBefore && moodAfter;
      case 1: return rating > 0;
      case 2: return true; // Optional
      case 3: return true; // Optional
      default: return true;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.journalContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={[`${BRAND.blue}10`, COLORS.bg]}
        style={styles.journalGradient}
      />

      {/* Header */}
      <View style={styles.journalHeader}>
        <View>
          <Text style={styles.journalTitle}>{steps[step].title}</Text>
          <Text style={styles.journalSubtitle}>{steps[step].subtitle}</Text>
        </View>
        <TouchableOpacity onPress={onSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Progress dots */}
      <View style={styles.progressDots}>
        {steps.map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              i === step && styles.progressDotActive,
              i < step && styles.progressDotCompleted,
            ]}
          />
        ))}
      </View>

      {/* Content */}
      <Animated.View style={[styles.journalContent, { opacity: fadeAnim }]}>
        {step === 0 && (
          <View style={styles.moodStep}>
            <MoodSelector
              label="Before the session"
              selected={moodBefore}
              onSelect={setMoodBefore}
            />
            <MoodSelector
              label="After the session"
              selected={moodAfter}
              onSelect={setMoodAfter}
            />

            {/* Mood change indicator */}
            {moodBefore && moodAfter && (
              <View style={styles.moodChange}>
                <Text style={styles.moodChangeText}>
                  {moodAfter === 'great' && moodBefore !== 'great'
                    ? '🎉 Great improvement!'
                    : moodAfter === moodBefore
                    ? '→ Steady state'
                    : Object.keys(MOOD_CONFIG).indexOf(moodAfter) < Object.keys(MOOD_CONFIG).indexOf(moodBefore)
                    ? '📈 Mood improved!'
                    : '💭 Next time will be better'}
                </Text>
              </View>
            )}
          </View>
        )}

        {step === 1 && (
          <View style={styles.ratingStep}>
            <View style={styles.sessionSummary}>
              <Text style={styles.summaryEmoji}>🎯</Text>
              <Text style={styles.summaryText}>{sessionDuration} min focused</Text>
            </View>
            <RatingStars rating={rating} onRate={setRating} />
            {rating > 0 && (
              <Text style={styles.ratingFeedback}>
                {rating === 5 ? '🌟 Perfect flow state!' :
                 rating === 4 ? '💪 Great session!' :
                 rating === 3 ? '👍 Good effort!' :
                 rating === 2 ? '🔄 Room to improve' :
                 '💭 What happened?'}
              </Text>
            )}
          </View>
        )}

        {step === 2 && (
          <View style={styles.reflectionStep}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>✨ What went well?</Text>
              <TextInput
                style={styles.textInput}
                value={wentWell}
                onChangeText={setWentWell}
                placeholder="I stayed focused when..."
                placeholderTextColor={COLORS.textTertiary}
                multiline
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>🔄 What could improve?</Text>
              <TextInput
                style={styles.textInput}
                value={couldImprove}
                onChangeText={setCouldImprove}
                placeholder="Next time I'll try..."
                placeholderTextColor={COLORS.textTertiary}
                multiline
              />
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.finalStep}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>🙏 Gratitude moment</Text>
              <TextInput
                style={styles.textInput}
                value={gratitude}
                onChangeText={setGratitude}
                placeholder="I'm grateful for..."
                placeholderTextColor={COLORS.textTertiary}
                multiline
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>📝 Any other thoughts?</Text>
              <TextInput
                style={[styles.textInput, styles.textInputLarge]}
                value={freeNote}
                onChangeText={setFreeNote}
                placeholder="Free write..."
                placeholderTextColor={COLORS.textTertiary}
                multiline
              />
            </View>
          </View>
        )}
      </Animated.View>

      {/* Next button */}
      <View style={styles.journalFooter}>
        <TouchableOpacity
          style={[styles.nextButton, !canProceed() && styles.nextButtonDisabled]}
          onPress={nextStep}
          disabled={!canProceed()}
        >
          <LinearGradient
            colors={canProceed() ? [BRAND.blue, BRAND.pink] : [COLORS.subtle, COLORS.subtle]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextButtonGradient}
          >
            <Text style={[
              styles.nextButtonText,
              !canProceed() && styles.nextButtonTextDisabled
            ]}>
              {step === steps.length - 1 ? 'Complete' : 'Continue'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// Journal Entry Card (for history view)
export function JournalEntryCard({ entry }: { entry: JournalEntry }) {
  const moodBeforeConfig = MOOD_CONFIG[entry.moodBefore];
  const moodAfterConfig = MOOD_CONFIG[entry.moodAfter];

  return (
    <View style={styles.entryCard}>
      <View style={styles.entryHeader}>
        <Text style={styles.entryDate}>
          {entry.date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
        <View style={styles.entryRating}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Text key={star} style={styles.entryRatingStar}>
              {star <= entry.rating ? '★' : '☆'}
            </Text>
          ))}
        </View>
      </View>

      {/* Mood change */}
      <View style={styles.entryMoods}>
        <View style={[styles.entryMoodBadge, { backgroundColor: `${moodBeforeConfig.color}15` }]}>
          <Text>{moodBeforeConfig.emoji}</Text>
          <Text style={[styles.entryMoodText, { color: moodBeforeConfig.color }]}>Before</Text>
        </View>
        <Text style={styles.entryMoodArrow}>→</Text>
        <View style={[styles.entryMoodBadge, { backgroundColor: `${moodAfterConfig.color}15` }]}>
          <Text>{moodAfterConfig.emoji}</Text>
          <Text style={[styles.entryMoodText, { color: moodAfterConfig.color }]}>After</Text>
        </View>
      </View>

      {/* Reflections */}
      {entry.wentWell && (
        <View style={styles.entrySection}>
          <Text style={styles.entrySectionLabel}>✨ Went well</Text>
          <Text style={styles.entrySectionText}>{entry.wentWell}</Text>
        </View>
      )}

      {entry.gratitude && (
        <View style={styles.entrySection}>
          <Text style={styles.entrySectionLabel}>🙏 Gratitude</Text>
          <Text style={styles.entrySectionText}>{entry.gratitude}</Text>
        </View>
      )}

      {/* Tags */}
      {entry.tags.length > 0 && (
        <View style={styles.entryTags}>
          {entry.tags.map((tag, index) => (
            <View key={index} style={styles.entryTag}>
              <Text style={styles.entryTagText}>#{tag}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// Weekly Journal Summary
export function WeeklyJournalSummary({
  entries,
  weekStart,
}: {
  entries: JournalEntry[];
  weekStart: Date;
}) {
  const avgRating = entries.length > 0
    ? entries.reduce((sum, e) => sum + e.rating, 0) / entries.length
    : 0;

  const moodImprovement = entries.filter(
    e => Object.keys(MOOD_CONFIG).indexOf(e.moodAfter) < Object.keys(MOOD_CONFIG).indexOf(e.moodBefore)
  ).length;

  return (
    <View style={styles.summaryCard}>
      <LinearGradient
        colors={[`${BRAND.blue}10`, `${BRAND.pink}05`]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <Text style={styles.summaryTitle}>Weekly Journal Summary</Text>
      <Text style={styles.summaryDate}>
        {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} -
        {new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      </Text>

      <View style={styles.summaryStats}>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryStatValue}>{entries.length}</Text>
          <Text style={styles.summaryStatLabel}>Entries</Text>
        </View>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryStatValue}>{avgRating.toFixed(1)} ★</Text>
          <Text style={styles.summaryStatLabel}>Avg Rating</Text>
        </View>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryStatValue}>{moodImprovement}</Text>
          <Text style={styles.summaryStatLabel}>Mood Boosts</Text>
        </View>
      </View>
    </View>
  );
}

// Quick Prompt Widget
export function QuickPromptWidget({
  onRespond,
}: {
  onRespond: (prompt: JournalPrompt, response: string) => void;
}) {
  const [currentPrompt] = useState(() =>
    JOURNAL_PROMPTS[Math.floor(Math.random() * JOURNAL_PROMPTS.length)]
  );
  const [response, setResponse] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={styles.quickPromptWidget}>
      <TouchableOpacity
        style={styles.quickPromptHeader}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <Text style={styles.quickPromptIcon}>{currentPrompt.icon}</Text>
        <Text style={styles.quickPromptText}>{currentPrompt.question}</Text>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.quickPromptInput}>
          <TextInput
            style={styles.quickPromptTextInput}
            value={response}
            onChangeText={setResponse}
            placeholder="Your thoughts..."
            placeholderTextColor={COLORS.textTertiary}
            multiline
          />
          <TouchableOpacity
            style={[styles.quickPromptSubmit, !response && styles.quickPromptSubmitDisabled]}
            onPress={() => {
              if (response) {
                onRespond(currentPrompt, response);
                setResponse('');
                setIsExpanded(false);
              }
            }}
            disabled={!response}
          >
            <Text style={styles.quickPromptSubmitText}>Save</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Journal container
  journalContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  journalGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  journalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  journalTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  journalSubtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
    paddingVertical: SPACING.sm,
  },

  // Progress dots
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.subtle,
  },
  progressDotActive: {
    backgroundColor: BRAND.blue,
    width: 24,
  },
  progressDotCompleted: {
    backgroundColor: COLORS.success,
  },

  // Content
  journalContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },

  // Mood selector
  moodSelector: {
    marginBottom: SPACING.lg,
  },
  moodLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  moodOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodOption: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.divider,
    minWidth: 60,
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  moodStep: {},
  moodChange: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  moodChangeText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  // Rating
  ratingStep: {
    alignItems: 'center',
  },
  sessionSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  summaryEmoji: {
    fontSize: 32,
  },
  summaryText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  ratingContainer: {
    alignItems: 'center',
  },
  ratingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  starsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  star: {
    fontSize: 44,
    color: COLORS.divider,
  },
  starFilled: {
    color: '#FFD700',
  },
  ratingFeedback: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
  },

  // Reflection
  reflectionStep: {
    gap: SPACING.lg,
  },
  finalStep: {
    gap: SPACING.lg,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  textInput: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    fontSize: 15,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.divider,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  textInputLarge: {
    minHeight: 120,
  },

  // Footer
  journalFooter: {
    padding: SPACING.lg,
  },
  nextButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonGradient: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  nextButtonTextDisabled: {
    color: COLORS.textTertiary,
  },

  // Entry card
  entryCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  entryDate: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  entryRating: {
    flexDirection: 'row',
  },
  entryRatingStar: {
    fontSize: 14,
    color: '#FFD700',
  },
  entryMoods: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  entryMoodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  entryMoodText: {
    fontSize: 12,
    fontWeight: '600',
  },
  entryMoodArrow: {
    fontSize: 16,
    color: COLORS.textTertiary,
  },
  entrySection: {
    marginBottom: SPACING.sm,
  },
  entrySectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
    marginBottom: 4,
  },
  entrySectionText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  entryTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  entryTag: {
    backgroundColor: COLORS.subtle,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  entryTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Summary card
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: 'hidden',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  summaryDate: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginBottom: SPACING.md,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryStat: {
    alignItems: 'center',
  },
  summaryStatValue: {
    fontSize: 24,
    fontWeight: '700',
    color: BRAND.blue,
  },
  summaryStatLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 4,
  },

  // Quick prompt widget
  quickPromptWidget: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: 'hidden',
  },
  quickPromptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  quickPromptIcon: {
    fontSize: 20,
  },
  quickPromptText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  quickPromptInput: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    padding: SPACING.md,
  },
  quickPromptTextInput: {
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    fontSize: 14,
    color: COLORS.textPrimary,
    minHeight: 60,
    textAlignVertical: 'top',
    marginBottom: SPACING.sm,
  },
  quickPromptSubmit: {
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  quickPromptSubmitDisabled: {
    backgroundColor: COLORS.subtle,
  },
  quickPromptSubmitText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Prompt card
  promptCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: 'hidden',
  },
  promptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  promptIcon: {
    fontSize: 18,
  },
  promptQuestion: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  promptChevron: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  promptInput: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    fontSize: 14,
    color: COLORS.textPrimary,
    minHeight: 60,
  },
});

export default PostSessionJournal;
