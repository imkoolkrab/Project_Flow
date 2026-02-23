/**
 * MeditationSession Component
 *
 * Premium guided meditation experiences
 * Features ambient backgrounds, timed sessions, and guided audio cues
 */

import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  FlatList,
} from 'react-native';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';
import { haptics } from '../services/sound';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface MeditationType {
  id: string;
  name: string;
  description: string;
  icon: string;
  duration: number; // minutes
  category: 'mindfulness' | 'sleep' | 'focus' | 'stress' | 'gratitude' | 'body-scan';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  premium?: boolean;
  steps: MeditationStep[];
}

interface MeditationStep {
  instruction: string;
  duration: number; // seconds
  breathCue?: 'inhale' | 'exhale' | 'hold';
  bellSound?: boolean;
}

const MEDITATION_LIBRARY: MeditationType[] = [
  // ============================================
  // MINDFULNESS MEDITATIONS
  // ============================================
  {
    id: 'mindful-moment',
    name: 'Mindful Moment',
    description: 'A quick reset for your busy day',
    icon: '🧘',
    duration: 3,
    category: 'mindfulness',
    difficulty: 'beginner',
    steps: [
      { instruction: 'Find a comfortable position and close your eyes', duration: 10, bellSound: true },
      { instruction: 'Take a deep breath in...', duration: 4, breathCue: 'inhale' },
      { instruction: 'And slowly release...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Notice how your body feels in this moment', duration: 15 },
      { instruction: 'Breathe in calm and peace...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Breathe out tension and stress...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Let your thoughts pass like clouds in the sky', duration: 20 },
      { instruction: 'Deep breath in...', duration: 4, breathCue: 'inhale' },
      { instruction: 'And release...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Continue breathing naturally', duration: 30 },
      { instruction: 'Slowly bring awareness back to your surroundings', duration: 15 },
      { instruction: 'When ready, gently open your eyes', duration: 10, bellSound: true },
    ],
  },
  {
    id: 'present-awareness',
    name: 'Present Awareness',
    description: 'Cultivate deep presence and clarity',
    icon: '✨',
    duration: 10,
    category: 'mindfulness',
    difficulty: 'intermediate',
    steps: [
      { instruction: 'Settle into stillness', duration: 15, bellSound: true },
      { instruction: 'Take three deep breaths to arrive fully here', duration: 18 },
      { instruction: 'Notice the sounds around you without judgment', duration: 30 },
      { instruction: 'Feel the weight of your body supported beneath you', duration: 30 },
      { instruction: 'Bring attention to your breath, just observing', duration: 45 },
      { instruction: 'When thoughts arise, gently return to the breath', duration: 60 },
      { instruction: 'Expand awareness to include your whole body', duration: 45 },
      { instruction: 'Rest in this spacious awareness', duration: 90 },
      { instruction: 'Notice the quality of your mind right now', duration: 45 },
      { instruction: 'Continue resting in open awareness', duration: 90 },
      { instruction: 'Slowly deepen your breath', duration: 20 },
      { instruction: 'Carry this presence with you', duration: 15, bellSound: true },
    ],
  },
  {
    id: 'loving-kindness',
    name: 'Loving Kindness',
    description: 'Metta meditation for compassion',
    icon: '💕',
    duration: 12,
    category: 'mindfulness',
    difficulty: 'intermediate',
    premium: true,
    steps: [
      { instruction: 'Settle into a comfortable position', duration: 15, bellSound: true },
      { instruction: 'Place your hand on your heart', duration: 10 },
      { instruction: 'Breathe gently and feel your heartbeat', duration: 20 },
      { instruction: 'Silently say: May I be happy', duration: 15 },
      { instruction: 'May I be healthy', duration: 12 },
      { instruction: 'May I be safe', duration: 12 },
      { instruction: 'May I live with ease', duration: 15 },
      { instruction: 'Feel warmth spreading through your chest', duration: 25 },
      { instruction: 'Now bring to mind someone you love', duration: 20 },
      { instruction: 'May they be happy', duration: 15 },
      { instruction: 'May they be healthy', duration: 12 },
      { instruction: 'May they be safe', duration: 12 },
      { instruction: 'May they live with ease', duration: 15 },
      { instruction: 'Extend this love to all beings everywhere', duration: 30 },
      { instruction: 'May all beings be happy and free', duration: 25 },
      { instruction: 'Breathe in love...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Breathe out compassion...', duration: 7, breathCue: 'exhale' },
      { instruction: 'Rest in this boundless love', duration: 60 },
      { instruction: 'Slowly return, heart full of kindness', duration: 20, bellSound: true },
    ],
  },
  {
    id: 'noting-practice',
    name: 'Noting Practice',
    description: 'Label thoughts to gain distance',
    icon: '🏷️',
    duration: 8,
    category: 'mindfulness',
    difficulty: 'intermediate',
    premium: true,
    steps: [
      { instruction: 'Sit comfortably and close your eyes', duration: 10, bellSound: true },
      { instruction: 'Begin with three grounding breaths', duration: 18 },
      { instruction: 'Settle your attention on the breath', duration: 30 },
      { instruction: 'When a thought arises, silently label it "thinking"', duration: 40 },
      { instruction: 'Then gently return to the breath', duration: 20 },
      { instruction: 'If you feel something, label it "feeling"', duration: 30 },
      { instruction: 'Return to the breath', duration: 20 },
      { instruction: 'Sound? Label it "hearing"', duration: 25 },
      { instruction: 'Body sensation? "Sensing"', duration: 25 },
      { instruction: 'Continue noting whatever arises', duration: 60 },
      { instruction: 'Thinking... feeling... hearing... sensing...', duration: 45 },
      { instruction: 'Each label creates space from experience', duration: 30 },
      { instruction: 'You are not your thoughts', duration: 20 },
      { instruction: 'You are the awareness noticing them', duration: 25 },
      { instruction: 'Rest in pure awareness', duration: 40 },
      { instruction: 'Gently return to normal awareness', duration: 15, bellSound: true },
    ],
  },

  // ============================================
  // FOCUS MEDITATIONS
  // ============================================
  {
    id: 'laser-focus',
    name: 'Laser Focus',
    description: 'Sharpen concentration before deep work',
    icon: '🎯',
    duration: 5,
    category: 'focus',
    difficulty: 'beginner',
    steps: [
      { instruction: 'Sit tall with alertness and ease', duration: 10, bellSound: true },
      { instruction: 'Set an intention for your upcoming focus session', duration: 15 },
      { instruction: 'Breathe in energy and clarity...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Breathe out distractions...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Visualize completing your task successfully', duration: 20 },
      { instruction: 'Feel the satisfaction of focused work', duration: 15 },
      { instruction: 'Breathe in motivation...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Breathe out doubt...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Your mind is clear and ready', duration: 20 },
      { instruction: 'Hold this focused intention...', duration: 4, breathCue: 'hold' },
      { instruction: 'And release into action', duration: 6, breathCue: 'exhale' },
      { instruction: 'Open your eyes, ready to focus', duration: 10, bellSound: true },
    ],
  },
  {
    id: 'concentration-builder',
    name: 'Concentration Builder',
    description: 'Train single-pointed attention',
    icon: '🔬',
    duration: 10,
    category: 'focus',
    difficulty: 'intermediate',
    premium: true,
    steps: [
      { instruction: 'Find a comfortable, alert posture', duration: 15, bellSound: true },
      { instruction: 'Choose a single point of focus - the breath at your nostrils', duration: 20 },
      { instruction: 'Feel the cool air entering...', duration: 5, breathCue: 'inhale' },
      { instruction: 'The warm air leaving...', duration: 5, breathCue: 'exhale' },
      { instruction: 'Keep attention narrow and precise on this spot', duration: 45 },
      { instruction: 'When attention wanders, notice it immediately', duration: 30 },
      { instruction: 'Gently but firmly return to the nostrils', duration: 25 },
      { instruction: 'Each return strengthens your concentration muscle', duration: 30 },
      { instruction: 'Stay with the sensations at the nostrils', duration: 60 },
      { instruction: 'Sharpen your focus even more', duration: 45 },
      { instruction: 'Like a laser beam, precise and unwavering', duration: 40 },
      { instruction: 'Continue with this single-pointed attention', duration: 90 },
      { instruction: 'Notice how stable your mind has become', duration: 30 },
      { instruction: 'Carry this concentrated awareness forward', duration: 20, bellSound: true },
    ],
  },
  {
    id: 'clarity-boost',
    name: 'Clarity Boost',
    description: 'Clear mental fog and confusion',
    icon: '💎',
    duration: 6,
    category: 'focus',
    difficulty: 'beginner',
    steps: [
      { instruction: 'Sit up straight, embody alertness', duration: 10, bellSound: true },
      { instruction: 'Take three sharp, energizing breaths', duration: 12 },
      { instruction: 'Imagine fog lifting from your mind', duration: 20 },
      { instruction: 'With each breath, more clarity emerges', duration: 25 },
      { instruction: 'Breathe in brightness...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Breathe out confusion...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Your thoughts become crisp and clear', duration: 25 },
      { instruction: 'Like sunlight breaking through clouds', duration: 20 },
      { instruction: 'Inhale crystal clarity...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Exhale any remaining haze...', duration: 7, breathCue: 'exhale' },
      { instruction: 'Your mind is a still, clear lake', duration: 30 },
      { instruction: 'Thoughts arise like ripples and settle', duration: 25 },
      { instruction: 'Rest in this pristine clarity', duration: 40 },
      { instruction: 'Open your eyes with a clear, fresh mind', duration: 15, bellSound: true },
    ],
  },

  // ============================================
  // STRESS RELIEF MEDITATIONS
  // ============================================
  {
    id: 'stress-release',
    name: 'Stress Release',
    description: 'Let go of tension and find calm',
    icon: '🌊',
    duration: 7,
    category: 'stress',
    difficulty: 'beginner',
    steps: [
      { instruction: 'Close your eyes and take a moment to arrive', duration: 10, bellSound: true },
      { instruction: 'Notice any areas of tension in your body', duration: 20 },
      { instruction: 'Breathe deeply into those tight spaces...', duration: 5, breathCue: 'inhale' },
      { instruction: 'And release the tension as you exhale...', duration: 7, breathCue: 'exhale' },
      { instruction: 'Relax your forehead, your jaw, your shoulders', duration: 25 },
      { instruction: 'Each breath carries away more stress', duration: 30 },
      { instruction: 'Imagine stress melting away like snow in sunlight', duration: 30 },
      { instruction: 'Deep calming breath in...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Long releasing breath out...', duration: 8, breathCue: 'exhale' },
      { instruction: 'Feel yourself becoming lighter', duration: 30 },
      { instruction: 'You are safe. You are calm. You are at peace.', duration: 30 },
      { instruction: 'Rest in this peaceful state', duration: 60 },
      { instruction: 'Gently return, carrying this calm with you', duration: 15, bellSound: true },
    ],
  },
  {
    id: 'anxiety-antidote',
    name: 'Anxiety Antidote',
    description: 'Calm racing thoughts and worry',
    icon: '🛡️',
    duration: 8,
    category: 'stress',
    difficulty: 'beginner',
    premium: true,
    steps: [
      { instruction: 'You are safe in this moment', duration: 10, bellSound: true },
      { instruction: 'Place both feet firmly on the ground', duration: 15 },
      { instruction: 'Feel the solid earth supporting you', duration: 20 },
      { instruction: 'Breathe slowly and deeply...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Long, extended exhale...', duration: 8, breathCue: 'exhale' },
      { instruction: 'Notice 5 things you can see around you', duration: 25 },
      { instruction: 'Notice 4 things you can touch', duration: 20 },
      { instruction: 'Notice 3 things you can hear', duration: 20 },
      { instruction: 'Grounding breath in...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Calming breath out...', duration: 7, breathCue: 'exhale' },
      { instruction: 'You are here. You are now. You are okay.', duration: 25 },
      { instruction: 'Anxiety is just energy - let it move through you', duration: 30 },
      { instruction: 'It rises like a wave...', duration: 20 },
      { instruction: 'And passes...', duration: 20 },
      { instruction: 'Continue breathing, safe and grounded', duration: 45 },
      { instruction: 'The storm passes. You remain.', duration: 25 },
      { instruction: 'Open your eyes gently, calm and centered', duration: 15, bellSound: true },
    ],
  },
  {
    id: 'tension-tamer',
    name: 'Tension Tamer',
    description: 'Progressive muscle relaxation',
    icon: '💆',
    duration: 10,
    category: 'stress',
    difficulty: 'beginner',
    steps: [
      { instruction: 'Lie down or sit back comfortably', duration: 15, bellSound: true },
      { instruction: 'We\'ll tense and release each muscle group', duration: 15 },
      { instruction: 'Start with your feet - curl your toes tightly', duration: 10 },
      { instruction: 'Hold the tension...', duration: 5, breathCue: 'hold' },
      { instruction: 'And release completely', duration: 10 },
      { instruction: 'Tense your calves - press heels down', duration: 10 },
      { instruction: 'Hold...', duration: 5, breathCue: 'hold' },
      { instruction: 'Release and feel the difference', duration: 10 },
      { instruction: 'Squeeze your thighs tightly', duration: 8 },
      { instruction: 'Hold...', duration: 5, breathCue: 'hold' },
      { instruction: 'Let go completely', duration: 10 },
      { instruction: 'Tense your stomach muscles', duration: 8 },
      { instruction: 'Hold...', duration: 5, breathCue: 'hold' },
      { instruction: 'Release with a sigh', duration: 10 },
      { instruction: 'Make fists with both hands', duration: 8 },
      { instruction: 'Hold tightly...', duration: 5, breathCue: 'hold' },
      { instruction: 'Open and release', duration: 10 },
      { instruction: 'Shrug shoulders to your ears', duration: 8 },
      { instruction: 'Hold...', duration: 5, breathCue: 'hold' },
      { instruction: 'Drop them down and relax', duration: 12 },
      { instruction: 'Scrunch up your face tightly', duration: 8 },
      { instruction: 'Hold...', duration: 5, breathCue: 'hold' },
      { instruction: 'Smooth and release', duration: 10 },
      { instruction: 'Feel your whole body now, completely relaxed', duration: 40 },
      { instruction: 'This is what relaxation feels like', duration: 25 },
      { instruction: 'Breathe and enjoy this peace', duration: 30 },
      { instruction: 'Slowly return, carrying this relaxation with you', duration: 15, bellSound: true },
    ],
  },

  // ============================================
  // SLEEP MEDITATIONS
  // ============================================
  {
    id: 'sleep-journey',
    name: 'Sleep Journey',
    description: 'Drift into peaceful, restorative sleep',
    icon: '🌙',
    duration: 15,
    category: 'sleep',
    difficulty: 'beginner',
    steps: [
      { instruction: 'Lie down comfortably and close your eyes', duration: 15, bellSound: true },
      { instruction: 'Let your body sink into the bed beneath you', duration: 20 },
      { instruction: 'Take a slow, deep breath...', duration: 5, breathCue: 'inhale' },
      { instruction: 'And let it all go...', duration: 8, breathCue: 'exhale' },
      { instruction: 'Release any thoughts about tomorrow', duration: 25 },
      { instruction: 'The day is done. You\'ve done enough.', duration: 20 },
      { instruction: 'Feel heaviness in your eyelids', duration: 20 },
      { instruction: 'Your arms and legs growing heavier', duration: 25 },
      { instruction: 'Slow, peaceful breath in...', duration: 6, breathCue: 'inhale' },
      { instruction: 'Soft, gentle breath out...', duration: 8, breathCue: 'exhale' },
      { instruction: 'Imagine floating on a calm, warm ocean', duration: 40 },
      { instruction: 'Gentle waves rocking you to sleep', duration: 40 },
      { instruction: 'Deeper and deeper into rest', duration: 60 },
      { instruction: 'Continue breathing slowly and peacefully', duration: 120 },
      { instruction: 'Drifting... floating... sleeping...', duration: 60 },
      { instruction: '...', duration: 120 },
    ],
  },
  {
    id: 'dream-preparation',
    name: 'Dream Preparation',
    description: 'Prepare for lucid, restful dreams',
    icon: '🌌',
    duration: 12,
    category: 'sleep',
    difficulty: 'intermediate',
    premium: true,
    steps: [
      { instruction: 'Lie in your favorite sleep position', duration: 15, bellSound: true },
      { instruction: 'Tonight, you will sleep deeply and dream vividly', duration: 15 },
      { instruction: 'Let your body become heavy and relaxed', duration: 25 },
      { instruction: 'Slow, sleep-inducing breath in...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Even slower breath out...', duration: 8, breathCue: 'exhale' },
      { instruction: 'Imagine a staircase descending into peaceful darkness', duration: 30 },
      { instruction: 'With each breath, you descend one step', duration: 25 },
      { instruction: 'Ten... sinking deeper', duration: 15 },
      { instruction: 'Nine... more relaxed', duration: 15 },
      { instruction: 'Eight... letting go', duration: 15 },
      { instruction: 'Seven... so peaceful', duration: 15 },
      { instruction: 'Six... drifting down', duration: 15 },
      { instruction: 'Five... deeper still', duration: 15 },
      { instruction: 'Four... almost there', duration: 15 },
      { instruction: 'Three... so sleepy', duration: 15 },
      { instruction: 'Two... nearly asleep', duration: 15 },
      { instruction: 'One... entering the dream world', duration: 20 },
      { instruction: 'You are now in a beautiful dream garden', duration: 30 },
      { instruction: 'Explore freely... you are safe here...', duration: 60 },
      { instruction: '...', duration: 120 },
    ],
  },
  {
    id: 'midnight-reset',
    name: 'Midnight Reset',
    description: 'For when you wake at 3am',
    icon: '🌃',
    duration: 8,
    category: 'sleep',
    difficulty: 'beginner',
    premium: true,
    steps: [
      { instruction: 'You woke up, and that\'s okay', duration: 10, bellSound: true },
      { instruction: 'Don\'t look at the clock or your phone', duration: 10 },
      { instruction: 'Simply lie back and breathe', duration: 15 },
      { instruction: 'Long, slow breath in...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Even longer breath out...', duration: 8, breathCue: 'exhale' },
      { instruction: 'Your bed is warm and comfortable', duration: 20 },
      { instruction: 'There\'s nowhere to be, nothing to do', duration: 20 },
      { instruction: 'Just rest here in the quiet darkness', duration: 30 },
      { instruction: 'If thoughts come, let them float by', duration: 25 },
      { instruction: 'Like leaves on a gentle stream', duration: 20 },
      { instruction: 'Breathe in peace...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Breathe out any tension...', duration: 7, breathCue: 'exhale' },
      { instruction: 'Your body knows how to sleep', duration: 20 },
      { instruction: 'Trust it to carry you back down', duration: 25 },
      { instruction: 'Sinking... relaxing... drifting...', duration: 45 },
      { instruction: '...', duration: 90 },
    ],
  },

  // ============================================
  // GRATITUDE MEDITATIONS
  // ============================================
  {
    id: 'gratitude-practice',
    name: 'Gratitude Practice',
    description: 'Cultivate appreciation and joy',
    icon: '🙏',
    duration: 5,
    category: 'gratitude',
    difficulty: 'beginner',
    steps: [
      { instruction: 'Settle in and soften your gaze or close your eyes', duration: 10, bellSound: true },
      { instruction: 'Bring to mind something simple you\'re grateful for', duration: 20 },
      { instruction: 'Perhaps clean water, a warm home, or food', duration: 20 },
      { instruction: 'Really feel the appreciation in your heart', duration: 25 },
      { instruction: 'Now think of a person who has helped you', duration: 25 },
      { instruction: 'Send them silent thanks', duration: 20 },
      { instruction: 'Breathe in gratitude...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Breathe out appreciation...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Think of something about yourself you\'re grateful for', duration: 25 },
      { instruction: 'A skill, a quality, or simply being alive', duration: 25 },
      { instruction: 'Let this warmth fill your entire being', duration: 30 },
      { instruction: 'Carry this gratitude into your day', duration: 15, bellSound: true },
    ],
  },
  {
    id: 'abundance-awareness',
    name: 'Abundance Awareness',
    description: 'Recognize the richness of life',
    icon: '✨',
    duration: 7,
    category: 'gratitude',
    difficulty: 'beginner',
    premium: true,
    steps: [
      { instruction: 'Relax and take a centering breath', duration: 10, bellSound: true },
      { instruction: 'Consider: you are breathing without effort', duration: 20 },
      { instruction: 'Your heart beats without you asking it to', duration: 20 },
      { instruction: 'Feel gratitude for your body\'s wisdom', duration: 25 },
      { instruction: 'Think of someone who loves you', duration: 20 },
      { instruction: 'Feel that love now, in your heart', duration: 25 },
      { instruction: 'Breathe in this love...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Let it spread through you...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Consider the abundance around you', duration: 25 },
      { instruction: 'The air you breathe, freely given', duration: 20 },
      { instruction: 'The ground that supports you', duration: 20 },
      { instruction: 'The countless people who made today possible', duration: 25 },
      { instruction: 'Life is extraordinarily rich', duration: 20 },
      { instruction: 'Even in hard times, beauty remains', duration: 25 },
      { instruction: 'Rest in this feeling of abundance', duration: 35 },
      { instruction: 'Open your eyes with a grateful heart', duration: 15, bellSound: true },
    ],
  },

  // ============================================
  // BODY SCAN MEDITATIONS
  // ============================================
  {
    id: 'body-scan',
    name: 'Body Scan',
    description: 'Release tension from head to toe',
    icon: '🫁',
    duration: 12,
    category: 'body-scan',
    difficulty: 'intermediate',
    steps: [
      { instruction: 'Lie down or sit comfortably', duration: 10, bellSound: true },
      { instruction: 'Take three deep, cleansing breaths', duration: 18 },
      { instruction: 'Bring attention to the top of your head', duration: 20 },
      { instruction: 'Notice any sensations without trying to change them', duration: 20 },
      { instruction: 'Move awareness to your forehead and temples', duration: 25 },
      { instruction: 'Soften the muscles around your eyes', duration: 20 },
      { instruction: 'Relax your jaw, letting it drop slightly', duration: 20 },
      { instruction: 'Feel your neck and throat softening', duration: 25 },
      { instruction: 'Breathe into your shoulders...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Release tension as you exhale...', duration: 7, breathCue: 'exhale' },
      { instruction: 'Scan down through your arms to your fingertips', duration: 30 },
      { instruction: 'Notice your chest rising and falling', duration: 25 },
      { instruction: 'Feel your belly soften with each breath', duration: 25 },
      { instruction: 'Release any holding in your lower back', duration: 25 },
      { instruction: 'Let your hips be heavy and relaxed', duration: 25 },
      { instruction: 'Scan down through your thighs, knees, calves', duration: 35 },
      { instruction: 'All the way to your feet and toes', duration: 25 },
      { instruction: 'Feel your whole body at once, completely relaxed', duration: 40 },
      { instruction: 'Rest in this state of deep relaxation', duration: 60 },
      { instruction: 'Slowly begin to reawaken your body', duration: 20, bellSound: true },
    ],
  },
  {
    id: 'healing-light',
    name: 'Healing Light',
    description: 'Visualize healing energy through your body',
    icon: '🌟',
    duration: 10,
    category: 'body-scan',
    difficulty: 'intermediate',
    premium: true,
    steps: [
      { instruction: 'Lie down and close your eyes', duration: 10, bellSound: true },
      { instruction: 'Imagine a warm, golden light above your head', duration: 20 },
      { instruction: 'This light is pure healing energy', duration: 15 },
      { instruction: 'Breathe in this golden light...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Feel it enter the top of your head', duration: 10 },
      { instruction: 'It flows down, healing and relaxing your face', duration: 25 },
      { instruction: 'The light moves through your neck and shoulders', duration: 25 },
      { instruction: 'Any tension dissolves in its warmth', duration: 20 },
      { instruction: 'Down through your arms to your fingertips', duration: 25 },
      { instruction: 'Filling your chest with warm, healing light', duration: 25 },
      { instruction: 'Breathe in more light...', duration: 4, breathCue: 'inhale' },
      { instruction: 'The light flows through your belly, your hips', duration: 25 },
      { instruction: 'Down through your legs to your toes', duration: 25 },
      { instruction: 'Your entire body glows with golden healing light', duration: 35 },
      { instruction: 'Every cell is bathed in warmth and healing', duration: 30 },
      { instruction: 'Rest in this cocoon of light', duration: 45 },
      { instruction: 'Carry this healing with you as you return', duration: 20, bellSound: true },
    ],
  },
  {
    id: 'yoga-nidra',
    name: 'Yoga Nidra',
    description: 'Yogic sleep for deep restoration',
    icon: '🕉️',
    duration: 20,
    category: 'body-scan',
    difficulty: 'advanced',
    premium: true,
    steps: [
      { instruction: 'Lie in Savasana - arms at sides, palms up', duration: 15, bellSound: true },
      { instruction: 'Make a resolve, a sankalpa - a positive intention', duration: 20 },
      { instruction: 'State it silently, with feeling and conviction', duration: 20 },
      { instruction: 'Begin rotation of consciousness through the body', duration: 15 },
      { instruction: 'Become aware of your right thumb', duration: 8 },
      { instruction: 'Index finger... middle finger... ring finger... little finger', duration: 12 },
      { instruction: 'Palm of the hand... back of the hand', duration: 8 },
      { instruction: 'Wrist... forearm... elbow... upper arm... shoulder', duration: 15 },
      { instruction: 'Now the left thumb', duration: 5 },
      { instruction: 'Each finger... palm... back of hand', duration: 12 },
      { instruction: 'Wrist... forearm... elbow... upper arm... shoulder', duration: 12 },
      { instruction: 'Right foot big toe... each toe... sole... ankle', duration: 15 },
      { instruction: 'Calf... knee... thigh... hip', duration: 12 },
      { instruction: 'Left foot... each toe... sole... ankle... calf', duration: 15 },
      { instruction: 'Knee... thigh... hip', duration: 10 },
      { instruction: 'Pelvis... abdomen... chest', duration: 12 },
      { instruction: 'Throat... jaw... lips... nose... eyes', duration: 15 },
      { instruction: 'Forehead... crown of head', duration: 10 },
      { instruction: 'Whole right leg... whole left leg', duration: 12 },
      { instruction: 'Whole right arm... whole left arm', duration: 12 },
      { instruction: 'Whole back... whole front... whole head', duration: 15 },
      { instruction: 'Whole body... whole body... whole body', duration: 20 },
      { instruction: 'Feel the body as one unified field of awareness', duration: 40 },
      { instruction: 'Rest in this spacious awareness', duration: 90 },
      { instruction: 'Repeat your sankalpa three times', duration: 20 },
      { instruction: 'Become aware of your breath... your body on the floor', duration: 20 },
      { instruction: 'Gently wiggle fingers and toes', duration: 15 },
      { instruction: 'When ready, slowly open your eyes', duration: 15, bellSound: true },
    ],
  },

  // ============================================
  // ENERGY & MORNING MEDITATIONS
  // ============================================
  {
    id: 'morning-awakening',
    name: 'Morning Awakening',
    description: 'Energize and set intentions for the day',
    icon: '🌞',
    duration: 8,
    category: 'mindfulness',
    difficulty: 'beginner',
    steps: [
      { instruction: 'Sit up tall, spine straight, feeling alert', duration: 10, bellSound: true },
      { instruction: 'Take three energizing breaths through your nose', duration: 15 },
      { instruction: 'Feel grateful for this new day', duration: 20 },
      { instruction: 'What do you want to create today?', duration: 25 },
      { instruction: 'Visualize your day unfolding with ease', duration: 30 },
      { instruction: 'See yourself moving through challenges with grace', duration: 25 },
      { instruction: 'Breathe in energy and possibility...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Breathe out any doubts or resistance...', duration: 6, breathCue: 'exhale' },
      { instruction: 'Set a clear intention: Today I will...', duration: 30 },
      { instruction: 'Make it specific and positive', duration: 20 },
      { instruction: 'Feel the commitment in your heart', duration: 25 },
      { instruction: 'You have everything you need within you', duration: 25 },
      { instruction: 'This is your day. Make it count.', duration: 20 },
      { instruction: 'Open your eyes, ready to begin', duration: 15, bellSound: true },
    ],
  },
  {
    id: 'confidence-boost',
    name: 'Confidence Boost',
    description: 'Build self-assurance before important moments',
    icon: '💪',
    duration: 6,
    category: 'focus',
    difficulty: 'beginner',
    premium: true,
    steps: [
      { instruction: 'Stand or sit with strength and presence', duration: 10, bellSound: true },
      { instruction: 'Recall a time when you felt completely confident', duration: 20 },
      { instruction: 'Where in your body do you feel that confidence?', duration: 20 },
      { instruction: 'Amplify that feeling', duration: 15 },
      { instruction: 'Breathe power into your center...', duration: 4, breathCue: 'inhale' },
      { instruction: 'Stand taller, shoulders back', duration: 10 },
      { instruction: 'You\'ve succeeded before. You\'ll succeed again.', duration: 20 },
      { instruction: 'Imagine walking into the situation with ease', duration: 25 },
      { instruction: 'See yourself performing brilliantly', duration: 25 },
      { instruction: 'Hear people appreciating your contribution', duration: 20 },
      { instruction: 'Feel the satisfaction of success', duration: 20 },
      { instruction: 'This confidence is yours to claim', duration: 20 },
      { instruction: 'Breathe it in, embody it fully', duration: 20 },
      { instruction: 'You\'ve got this', duration: 15, bellSound: true },
    ],
  },

  // ============================================
  // CREATIVITY & INSIGHT MEDITATIONS
  // ============================================
  {
    id: 'creative-flow',
    name: 'Creative Flow',
    description: 'Unlock imagination and inspiration',
    icon: '🎨',
    duration: 10,
    category: 'focus',
    difficulty: 'intermediate',
    premium: true,
    steps: [
      { instruction: 'Sit comfortably with an open, receptive posture', duration: 10, bellSound: true },
      { instruction: 'Let go of any need to force or control', duration: 20 },
      { instruction: 'Creativity flows through you, not from you', duration: 25 },
      { instruction: 'Breathe in spaciousness...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Breathe out resistance...', duration: 7, breathCue: 'exhale' },
      { instruction: 'Imagine a vast, empty canvas before you', duration: 25 },
      { instruction: 'Or an open field of pure possibility', duration: 25 },
      { instruction: 'Notice any images, words, or feelings that arise', duration: 40 },
      { instruction: 'Don\'t judge them. Just observe.', duration: 30 },
      { instruction: 'Your inner artist is waking up', duration: 25 },
      { instruction: 'What wants to be created through you?', duration: 35 },
      { instruction: 'Listen with your whole being', duration: 45 },
      { instruction: 'Trust what emerges', duration: 30 },
      { instruction: 'The muse is always here, waiting for you to be still', duration: 35 },
      { instruction: 'Rest in creative silence', duration: 60 },
      { instruction: 'When you\'re ready, bring your insights with you', duration: 20, bellSound: true },
    ],
  },
  {
    id: 'problem-solving',
    name: 'Problem Solving',
    description: 'Find clarity on challenging questions',
    icon: '💡',
    duration: 12,
    category: 'focus',
    difficulty: 'intermediate',
    steps: [
      { instruction: 'Settle into a comfortable position', duration: 15, bellSound: true },
      { instruction: 'Bring to mind the problem or question', duration: 20 },
      { instruction: 'State it clearly: "How do I..."', duration: 20 },
      { instruction: 'Then... let it go', duration: 15 },
      { instruction: 'Breathe and release the need to know', duration: 25 },
      { instruction: 'Trust that your unconscious is working on it', duration: 25 },
      { instruction: 'Return to the breath', duration: 30 },
      { instruction: 'In... and out...', duration: 40 },
      { instruction: 'A spacious mind allows insights to emerge', duration: 30 },
      { instruction: 'Continue breathing naturally', duration: 60 },
      { instruction: 'If solutions or ideas arise, notice them gently', duration: 40 },
      { instruction: 'Don\'t force or chase them', duration: 25 },
      { instruction: 'The answer is here, waiting to be discovered', duration: 35 },
      { instruction: 'Rest in not knowing', duration: 90 },
      { instruction: 'When you return, the path may be clearer', duration: 25 },
      { instruction: 'Slowly open your eyes with fresh perspective', duration: 20, bellSound: true },
    ],
  },

  // ============================================
  // HEALING & EMOTIONAL MEDITATIONS
  // ============================================
  {
    id: 'self-compassion',
    name: 'Self-Compassion',
    description: 'Treat yourself with kindness',
    icon: '💝',
    duration: 10,
    category: 'mindfulness',
    difficulty: 'intermediate',
    premium: true,
    steps: [
      { instruction: 'Place your hand on your heart', duration: 10, bellSound: true },
      { instruction: 'Feel the warmth of your hand', duration: 15 },
      { instruction: 'You are human. You make mistakes. This is okay.', duration: 25 },
      { instruction: 'What would you say to a dear friend in your situation?', duration: 30 },
      { instruction: 'Now say those same kind words to yourself', duration: 35 },
      { instruction: 'Breathe in self-compassion...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Breathe out self-judgment...', duration: 7, breathCue: 'exhale' },
      { instruction: 'I am doing my best', duration: 20 },
      { instruction: 'I am worthy of love and respect', duration: 25 },
      { instruction: 'May I be kind to myself', duration: 20 },
      { instruction: 'May I accept myself as I am', duration: 25 },
      { instruction: 'Feel the softening in your heart', duration: 30 },
      { instruction: 'This is what self-love feels like', duration: 30 },
      { instruction: 'You deserve your own compassion', duration: 25 },
      { instruction: 'Rest in gentle self-acceptance', duration: 60 },
      { instruction: 'Carry this kindness with you', duration: 20, bellSound: true },
    ],
  },
  {
    id: 'forgiveness-practice',
    name: 'Forgiveness Practice',
    description: 'Release resentment and find peace',
    icon: '🕊️',
    duration: 12,
    category: 'stress',
    difficulty: 'advanced',
    premium: true,
    steps: [
      { instruction: 'Sit with dignity and courage', duration: 15, bellSound: true },
      { instruction: 'This practice requires bravery', duration: 20 },
      { instruction: 'Forgiveness is for you, not them', duration: 25 },
      { instruction: 'Bring to mind someone who has hurt you', duration: 25 },
      { instruction: 'Notice any tightness or pain that arises', duration: 30 },
      { instruction: 'Breathe into that space...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Acknowledge the pain', duration: 20 },
      { instruction: 'You did not deserve to be hurt', duration: 20 },
      { instruction: 'And... carrying this pain hurts only you', duration: 30 },
      { instruction: 'Consider: can you release them from your heart?', duration: 35 },
      { instruction: 'Not because they deserve it', duration: 20 },
      { instruction: 'But because you deserve peace', duration: 25 },
      { instruction: 'Silently say: I release you. I forgive you. I am free.', duration: 35 },
      { instruction: 'Feel the weight lifting', duration: 40 },
      { instruction: 'Forgiveness is a gift you give yourself', duration: 30 },
      { instruction: 'Breathe freedom...', duration: 5, breathCue: 'inhale' },
      { instruction: 'Release the past...', duration: 7, breathCue: 'exhale' },
      { instruction: 'Rest in this newfound spaciousness', duration: 60 },
      { instruction: 'Return with a lighter heart', duration: 20, bellSound: true },
    ],
  },
  {
    id: 'inner-child-healing',
    name: 'Inner Child Healing',
    description: 'Connect with and nurture your younger self',
    icon: '🧸',
    duration: 15,
    category: 'stress',
    difficulty: 'advanced',
    premium: true,
    steps: [
      { instruction: 'Sit or lie down in a safe, comfortable space', duration: 15, bellSound: true },
      { instruction: 'Close your eyes and take several grounding breaths', duration: 20 },
      { instruction: 'Imagine yourself at age 5, 6, or 7', duration: 25 },
      { instruction: 'See this young child version of you', duration: 25 },
      { instruction: 'Notice what they\'re wearing, their expression', duration: 30 },
      { instruction: 'This child has been waiting for you', duration: 25 },
      { instruction: 'Approach them with gentleness', duration: 20 },
      { instruction: 'Ask: What do you need?', duration: 30 },
      { instruction: 'Listen without judgment', duration: 40 },
      { instruction: 'Maybe they need to be heard, held, or reassured', duration: 35 },
      { instruction: 'Tell them: You are safe now. I\'m here.', duration: 30 },
      { instruction: 'I will take care of you', duration: 25 },
      { instruction: 'You are loved exactly as you are', duration: 30 },
      { instruction: 'Imagine holding this child in your arms', duration: 35 },
      { instruction: 'Or holding their hand', duration: 25 },
      { instruction: 'Feel the connection between you', duration: 40 },
      { instruction: 'This child is still part of you', duration: 30 },
      { instruction: 'They need your love and protection', duration: 30 },
      { instruction: 'Promise to check in with them often', duration: 30 },
      { instruction: 'Rest together in safety and love', duration: 90 },
      { instruction: 'When you\'re ready, thank your inner child', duration: 25 },
      { instruction: 'Slowly return, bringing this healing with you', duration: 25, bellSound: true },
    ],
  },

  // ============================================
  // ADVANCED & SPECIALTY MEDITATIONS
  // ============================================
  {
    id: 'chakra-alignment',
    name: 'Chakra Alignment',
    description: 'Balance your energy centers',
    icon: '🌈',
    duration: 14,
    category: 'body-scan',
    difficulty: 'advanced',
    premium: true,
    steps: [
      { instruction: 'Sit with your spine straight, feet grounded', duration: 15, bellSound: true },
      { instruction: 'Bring awareness to the base of your spine', duration: 20 },
      { instruction: 'Root chakra - red, grounding energy', duration: 25 },
      { instruction: 'Breathe into it: I am safe, I am grounded', duration: 25 },
      { instruction: 'Move up to your sacral center, below the navel', duration: 20 },
      { instruction: 'Orange, creative energy', duration: 20 },
      { instruction: 'I feel, I create, I flow', duration: 20 },
      { instruction: 'Solar plexus at your stomach - yellow', duration: 20 },
      { instruction: 'Personal power: I am confident, I am strong', duration: 25 },
      { instruction: 'Heart center - green and pink', duration: 20 },
      { instruction: 'I love, I am loved, I am love itself', duration: 30 },
      { instruction: 'Throat chakra - blue', duration: 20 },
      { instruction: 'I speak my truth with clarity and kindness', duration: 25 },
      { instruction: 'Third eye between your brows - indigo', duration: 20 },
      { instruction: 'I see clearly, I trust my intuition', duration: 25 },
      { instruction: 'Crown at the top of your head - violet and white', duration: 25 },
      { instruction: 'I am connected to all that is', duration: 25 },
      { instruction: 'Visualize all seven centers glowing brightly', duration: 35 },
      { instruction: 'Aligned, balanced, flowing with energy', duration: 40 },
      { instruction: 'A rainbow pillar of light through your body', duration: 40 },
      { instruction: 'Rest in this energetic alignment', duration: 60 },
      { instruction: 'Slowly return, feeling balanced and whole', duration: 20, bellSound: true },
    ],
  },
  {
    id: 'walking-meditation-guide',
    name: 'Walking Meditation',
    description: 'Mindful movement meditation',
    icon: '👣',
    duration: 10,
    category: 'mindfulness',
    difficulty: 'intermediate',
    steps: [
      { instruction: 'Stand still, feet hip-width apart', duration: 15, bellSound: true },
      { instruction: 'Feel your feet on the ground', duration: 20 },
      { instruction: 'Weight distributed evenly', duration: 15 },
      { instruction: 'Take a slow, deliberate step forward', duration: 10 },
      { instruction: 'Notice: lifting... moving... placing...', duration: 20 },
      { instruction: 'Feel the shift of weight from heel to toe', duration: 25 },
      { instruction: 'Continue walking very slowly', duration: 30 },
      { instruction: 'Each step fully experienced', duration: 25 },
      { instruction: 'If your mind wanders, return to the feet', duration: 30 },
      { instruction: 'Walking... breathing... being present', duration: 40 },
      { instruction: 'No destination, just this step, and this one', duration: 35 },
      { instruction: 'Feel the miracle of movement', duration: 30 },
      { instruction: 'Continue at your own pace', duration: 90 },
      { instruction: 'When ready, stand still again', duration: 20 },
      { instruction: 'Notice how you feel - grounded, present, alive', duration: 25, bellSound: true },
    ],
  },
  {
    id: 'peak-performance',
    name: 'Peak Performance',
    description: 'Enter the zone for optimal achievement',
    icon: '🎯',
    duration: 8,
    category: 'focus',
    difficulty: 'intermediate',
    premium: true,
    steps: [
      { instruction: 'Sit with alertness and readiness', duration: 10, bellSound: true },
      { instruction: 'You are about to enter peak performance state', duration: 20 },
      { instruction: 'Recall your greatest achievement', duration: 25 },
      { instruction: 'Remember exactly how you felt', duration: 25 },
      { instruction: 'Confident, focused, unstoppable', duration: 20 },
      { instruction: 'Breathe that feeling into every cell...', duration: 5, breathCue: 'inhale' },
      { instruction: 'This is who you are', duration: 15 },
      { instruction: 'Visualize your task ahead', duration: 25 },
      { instruction: 'See yourself executing flawlessly', duration: 25 },
      { instruction: 'Every movement precise, every decision clear', duration: 25 },
      { instruction: 'You\'re in the zone - time slows down', duration: 25 },
      { instruction: 'Complete clarity, zero doubt', duration: 25 },
      { instruction: 'This is your natural state of excellence', duration: 25 },
      { instruction: 'Breathe power, breathe focus', duration: 20 },
      { instruction: 'You are ready. Now go achieve.', duration: 15, bellSound: true },
    ],
  },
];

// Hoisted outside component — created once, never re-allocated
const MEDITATION_CATEGORIES: { id: MeditationType['category'] | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: 'All', icon: '✨' },
  { id: 'mindfulness', label: 'Mindfulness', icon: '🧘' },
  { id: 'focus', label: 'Focus', icon: '🎯' },
  { id: 'stress', label: 'Stress', icon: '🌊' },
  { id: 'sleep', label: 'Sleep', icon: '🌙' },
  { id: 'gratitude', label: 'Gratitude', icon: '🙏' },
  { id: 'body-scan', label: 'Body', icon: '🫁' },
];

const MED_CARD_HEIGHT = 102;

// Memoized card — only re-renders when its specific meditation prop changes
const MeditationCard = memo(function MeditationCard({
  meditation,
  onPress,
}: {
  meditation: MeditationType;
  onPress: (m: MeditationType) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.meditationCard}
      onPress={() => onPress(meditation)}
      activeOpacity={0.8}
    >
      <View style={styles.cardIcon}>
        <Text style={styles.cardIconText}>{meditation.icon}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{meditation.name}</Text>
        <Text style={styles.cardDescription}>{meditation.description}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardDuration}>{meditation.duration} min</Text>
          <View style={styles.difficultyBadge}>
            <Text style={styles.difficultyText}>{meditation.difficulty}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.cardArrow}>›</Text>
    </TouchableOpacity>
  );
});

interface MeditationSessionProps {
  meditation?: MeditationType;
  onComplete?: () => void;
  onCancel?: () => void;
  showLibrary?: boolean;
}

export function MeditationSession({
  meditation: initialMeditation,
  onComplete,
  onCancel,
  showLibrary = true,
}: MeditationSessionProps) {
  const [selectedMeditation, setSelectedMeditation] = useState<MeditationType | null>(
    initialMeditation || null
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepTimeRemaining, setStepTimeRemaining] = useState(0);
  const [totalTimeRemaining, setTotalTimeRemaining] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<MeditationType['category'] | 'all'>('all');

  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const breatheAnim = useRef(new Animated.Value(0.8)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentStep = selectedMeditation?.steps[currentStepIndex];

  // Calculate total duration
  const getTotalDuration = (med: MeditationType) =>
    med.steps.reduce((sum, step) => sum + step.duration, 0);

  const startSession = useCallback(() => {
    if (!selectedMeditation) return;

    setIsPlaying(true);
    setCurrentStepIndex(0);
    setStepTimeRemaining(selectedMeditation.steps[0].duration);
    setTotalTimeRemaining(getTotalDuration(selectedMeditation));
    haptics.medium();

    // Start glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [selectedMeditation, glowAnim]);

  const stopSession = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setStepTimeRemaining(0);
    glowAnim.stopAnimation();
    glowAnim.setValue(0);
    onCancel?.();
  }, [glowAnim, onCancel]);

  // Breathing animation based on cues
  useEffect(() => {
    if (!isPlaying || !currentStep) return;

    if (currentStep.breathCue === 'inhale') {
      Animated.timing(breatheAnim, {
        toValue: 1.2,
        duration: currentStep.duration * 1000,
        useNativeDriver: true,
      }).start();
    } else if (currentStep.breathCue === 'exhale') {
      Animated.timing(breatheAnim, {
        toValue: 0.8,
        duration: currentStep.duration * 1000,
        useNativeDriver: true,
      }).start();
    }

    if (currentStep.bellSound) {
      haptics.success();
    }
  }, [currentStepIndex, isPlaying, currentStep, breatheAnim]);

  // Timer logic
  useEffect(() => {
    if (!isPlaying || !selectedMeditation) return;

    timerRef.current = setInterval(() => {
      setStepTimeRemaining(prev => {
        if (prev <= 1) {
          // Move to next step
          const nextIndex = currentStepIndex + 1;
          if (nextIndex >= selectedMeditation.steps.length) {
            // Session complete
            clearInterval(timerRef.current!);
            setIsPlaying(false);
            haptics.success();
            onComplete?.();
            return 0;
          }

          setCurrentStepIndex(nextIndex);
          // Fade transition
          Animated.sequence([
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
          ]).start();

          return selectedMeditation.steps[nextIndex].duration;
        }
        return prev - 1;
      });

      setTotalTimeRemaining(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, selectedMeditation, currentStepIndex, onComplete, fadeAnim]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredMeditations = useMemo(
    () => selectedCategory === 'all'
      ? MEDITATION_LIBRARY
      : MEDITATION_LIBRARY.filter(m => m.category === selectedCategory),
    [selectedCategory]
  );

  const handleSelectMeditation = useCallback((m: MeditationType) => {
    setSelectedMeditation(m);
  }, []);

  const renderMeditationCard = useCallback(({ item }: { item: MeditationType }) => (
    <MeditationCard meditation={item} onPress={handleSelectMeditation} />
  ), [handleSelectMeditation]);

  const medKeyExtractor = useCallback((item: MeditationType) => item.id, []);

  const getMedItemLayout = useCallback((_: any, index: number) => ({
    length: MED_CARD_HEIGHT,
    offset: MED_CARD_HEIGHT * index,
    index,
  }), []);

  // Active session view
  if (isPlaying && selectedMeditation && currentStep) {
    const glowOpacity = glowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 0.7],
    });

    return (
      <View style={styles.sessionContainer}>
        {/* Background glow */}
        <Animated.View
          style={[
            styles.backgroundGlow,
            { opacity: glowOpacity },
          ]}
        />

        {/* Timer */}
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{formatTime(totalTimeRemaining)}</Text>
          <Text style={styles.timerLabel}>remaining</Text>
        </View>

        {/* Breathing orb */}
        <Animated.View
          style={[
            styles.breatheOrb,
            { transform: [{ scale: breatheAnim }] },
          ]}
        >
          <Text style={styles.orbEmoji}>{selectedMeditation.icon}</Text>
        </Animated.View>

        {/* Instruction */}
        <Animated.View style={[styles.instructionContainer, { opacity: fadeAnim }]}>
          <Text style={styles.instructionText}>{currentStep.instruction}</Text>
          {currentStep.breathCue && (
            <Text style={styles.breathCue}>
              {currentStep.breathCue === 'inhale' && '⬆ Breathe In'}
              {currentStep.breathCue === 'exhale' && '⬇ Breathe Out'}
              {currentStep.breathCue === 'hold' && '⏸ Hold'}
            </Text>
          )}
        </Animated.View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressDots}>
            {selectedMeditation.steps.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.progressDot,
                  i < currentStepIndex && styles.progressDotComplete,
                  i === currentStepIndex && styles.progressDotActive,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Stop button */}
        <TouchableOpacity style={styles.stopButton} onPress={stopSession}>
          <Text style={styles.stopButtonText}>End Session</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Library view
  if (showLibrary && !selectedMeditation) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Meditation</Text>
          <Text style={styles.subtitle}>Find your inner calm</Text>
        </View>

        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryRow}
        >
          {MEDITATION_CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                selectedCategory === cat.id && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={styles.categoryIcon}>{cat.icon}</Text>
              <Text
                style={[
                  styles.categoryLabel,
                  selectedCategory === cat.id && styles.categoryLabelActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Meditation cards — FlatList for virtualized smooth scroll */}
        <FlatList
          data={filteredMeditations}
          renderItem={renderMeditationCard}
          keyExtractor={medKeyExtractor}
          getItemLayout={getMedItemLayout}
          style={styles.libraryScroll}
          contentContainerStyle={styles.libraryContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={Platform.OS !== 'web'}
          windowSize={7}
          maxToRenderPerBatch={10}
          initialNumToRender={10}
        />
      </View>
    );
  }

  // Selected meditation preview
  if (selectedMeditation && !isPlaying) {
    return (
      <ScrollView
        style={styles.previewScroll}
        contentContainerStyle={styles.previewContainer}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setSelectedMeditation(null)}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.previewIcon}>
          <Text style={styles.previewIconText}>{selectedMeditation.icon}</Text>
        </View>

        <Text style={styles.previewTitle}>{selectedMeditation.name}</Text>
        <Text style={styles.previewDescription}>{selectedMeditation.description}</Text>

        <View style={styles.previewMeta}>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{selectedMeditation.duration}</Text>
            <Text style={styles.metaLabel}>minutes</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{selectedMeditation.steps.length}</Text>
            <Text style={styles.metaLabel}>steps</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{selectedMeditation.difficulty}</Text>
            <Text style={styles.metaLabel}>level</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.startButton} onPress={startSession}>
          <Text style={styles.startButtonText}>Begin Session</Text>
        </TouchableOpacity>

        <Text style={styles.tipText}>
          Find a quiet space and get comfortable
        </Text>
      </ScrollView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // Categories
  categoryScroll: {
    maxHeight: 50,
    marginBottom: SPACING.md,
  },
  categoryRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    flexDirection: 'row',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: BRAND.blueSubtle,
    borderWidth: 1,
    borderColor: BRAND.blue,
  },
  categoryIcon: {
    fontSize: 14,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryLabelActive: {
    color: BRAND.blue,
  },

  // Library
  libraryScroll: {
    flex: 1,
  },
  libraryContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
    gap: SPACING.sm,
  },
  meditationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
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
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  cardIconText: {
    fontSize: 28,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cardDuration: {
    fontSize: 12,
    color: COLORS.textTertiary,
    fontWeight: '500',
  },
  difficultyBadge: {
    backgroundColor: COLORS.subtle,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  difficultyText: {
    fontSize: 10,
    color: COLORS.textTertiary,
    textTransform: 'capitalize',
  },
  cardArrow: {
    fontSize: 24,
    color: COLORS.textTertiary,
  },

  // Preview
  previewScroll: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  previewContainer: {
    alignItems: 'center',
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  backButtonText: {
    fontSize: 16,
    color: BRAND.blue,
    fontWeight: '500',
  },
  previewIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  previewIconText: {
    fontSize: 56,
  },
  previewTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  previewDescription: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  previewMeta: {
    flexDirection: 'row',
    marginBottom: SPACING.xl * 2,
  },
  metaItem: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  metaValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textTransform: 'capitalize',
  },
  metaLabel: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  metaDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
  },
  startButton: {
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl * 2,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.lg,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  tipText: {
    fontSize: 14,
    color: COLORS.textTertiary,
    fontStyle: 'italic',
  },

  // Session
  sessionContainer: {
    flex: 1,
    backgroundColor: '#0A0A1A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  backgroundGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BRAND.blue,
  },
  timerContainer: {
    position: 'absolute',
    top: 60,
    alignItems: 'center',
  },
  timerText: {
    fontSize: 32,
    fontWeight: '200',
    color: 'rgba(255,255,255,0.9)',
    fontVariant: ['tabular-nums'],
  },
  timerLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  breatheOrb: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl * 2,
  },
  orbEmoji: {
    fontSize: 64,
  },
  instructionContainer: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  instructionText: {
    fontSize: 22,
    fontWeight: '400',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 32,
  },
  breathCue: {
    fontSize: 16,
    color: BRAND.blue,
    marginTop: SPACING.md,
    fontWeight: '600',
  },
  progressContainer: {
    position: 'absolute',
    bottom: 120,
  },
  progressDots: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 300,
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressDotComplete: {
    backgroundColor: BRAND.blue,
  },
  progressDotActive: {
    backgroundColor: '#FFFFFF',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stopButton: {
    position: 'absolute',
    bottom: 50,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  stopButtonText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
  },
});

export { MEDITATION_LIBRARY };
