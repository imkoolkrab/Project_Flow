/**
 * YogaFlow Component
 *
 * Premium yoga sequences for focus, relaxation, and energy
 * Features pose guidance, breathing cues, and smooth transitions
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

export interface YogaPose {
  id: string;
  name: string;
  sanskritName: string;
  emoji: string;
  duration: number; // seconds
  instruction: string;
  breathCue?: 'inhale' | 'exhale' | 'hold';
  side?: 'left' | 'right' | 'both';
  transition?: string;
}

export interface YogaSequence {
  id: string;
  name: string;
  description: string;
  icon: string;
  duration: number; // minutes
  category: 'morning' | 'desk' | 'evening' | 'energy' | 'relaxation' | 'focus';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  poses: YogaPose[];
}

const YOGA_SEQUENCES: YogaSequence[] = [
  // Desk Yoga - perfect for work breaks
  {
    id: 'desk-reset',
    name: 'Desk Reset',
    description: 'Release tension from sitting',
    icon: '💼',
    duration: 5,
    category: 'desk',
    difficulty: 'beginner',
    poses: [
      {
        id: 'seated-breath',
        name: 'Seated Centering',
        sanskritName: 'Sukhasana',
        emoji: '🧘',
        duration: 20,
        instruction: 'Sit tall, feet flat on floor. Close eyes and take 3 deep breaths.',
        breathCue: 'inhale',
      },
      {
        id: 'neck-rolls',
        name: 'Neck Rolls',
        sanskritName: 'Greeva Sanchalana',
        emoji: '🔄',
        duration: 30,
        instruction: 'Slowly roll your head in circles, 3 times each direction.',
      },
      {
        id: 'shoulder-shrugs',
        name: 'Shoulder Shrugs',
        sanskritName: 'Skandha Sanchalana',
        emoji: '⬆️',
        duration: 20,
        instruction: 'Inhale, lift shoulders to ears. Exhale, release. Repeat 5 times.',
        breathCue: 'inhale',
      },
      {
        id: 'seated-twist-l',
        name: 'Seated Twist',
        sanskritName: 'Ardha Matsyendrasana',
        emoji: '🌀',
        duration: 25,
        instruction: 'Place right hand on left knee, twist gently left. Hold and breathe.',
        side: 'left',
      },
      {
        id: 'seated-twist-r',
        name: 'Seated Twist',
        sanskritName: 'Ardha Matsyendrasana',
        emoji: '🌀',
        duration: 25,
        instruction: 'Switch sides. Left hand on right knee, twist gently right.',
        side: 'right',
      },
      {
        id: 'wrist-circles',
        name: 'Wrist Circles',
        sanskritName: 'Manibandha Naman',
        emoji: '🔃',
        duration: 20,
        instruction: 'Circle wrists 5 times in each direction. Release typing tension.',
      },
      {
        id: 'eagle-arms',
        name: 'Eagle Arms',
        sanskritName: 'Garudasana Arms',
        emoji: '🦅',
        duration: 25,
        instruction: 'Cross right arm under left, press palms. Lift elbows, stretch shoulders.',
      },
      {
        id: 'seated-forward',
        name: 'Seated Forward Fold',
        sanskritName: 'Paschimottanasana',
        emoji: '🙇',
        duration: 30,
        instruction: 'Extend legs if possible, fold forward. Let head hang. Breathe deeply.',
        breathCue: 'exhale',
      },
      {
        id: 'closing-breath',
        name: 'Closing Breath',
        sanskritName: 'Pranayama',
        emoji: '🌟',
        duration: 20,
        instruction: 'Return to seated. Take 3 deep breaths. Feel refreshed and reset.',
        breathCue: 'inhale',
      },
    ],
  },

  // Morning Energizer
  {
    id: 'morning-flow',
    name: 'Morning Energizer',
    description: 'Wake up body and mind',
    icon: '🌅',
    duration: 10,
    category: 'morning',
    difficulty: 'beginner',
    poses: [
      {
        id: 'mountain',
        name: 'Mountain Pose',
        sanskritName: 'Tadasana',
        emoji: '🏔️',
        duration: 20,
        instruction: 'Stand tall, feet together, arms at sides. Ground through feet, lengthen spine.',
        breathCue: 'inhale',
      },
      {
        id: 'upward-salute',
        name: 'Upward Salute',
        sanskritName: 'Urdhva Hastasana',
        emoji: '🙌',
        duration: 15,
        instruction: 'Inhale, sweep arms overhead. Gaze up, gentle backbend.',
        breathCue: 'inhale',
      },
      {
        id: 'forward-fold',
        name: 'Forward Fold',
        sanskritName: 'Uttanasana',
        emoji: '🙇',
        duration: 25,
        instruction: 'Exhale, fold forward from hips. Let head hang, bend knees if needed.',
        breathCue: 'exhale',
      },
      {
        id: 'halfway-lift',
        name: 'Halfway Lift',
        sanskritName: 'Ardha Uttanasana',
        emoji: '📐',
        duration: 10,
        instruction: 'Inhale, flat back, hands on shins. Lengthen spine forward.',
        breathCue: 'inhale',
      },
      {
        id: 'low-lunge-r',
        name: 'Low Lunge',
        sanskritName: 'Anjaneyasana',
        emoji: '🦵',
        duration: 30,
        instruction: 'Step right foot back, lower knee. Arms up, open hip flexor.',
        side: 'right',
        breathCue: 'inhale',
      },
      {
        id: 'low-lunge-l',
        name: 'Low Lunge',
        sanskritName: 'Anjaneyasana',
        emoji: '🦵',
        duration: 30,
        instruction: 'Switch sides. Left foot back, lower knee. Arms up.',
        side: 'left',
      },
      {
        id: 'downdog',
        name: 'Downward Dog',
        sanskritName: 'Adho Mukha Svanasana',
        emoji: '🐕',
        duration: 40,
        instruction: 'Hands shoulder-width, feet hip-width. Lift hips high, pedal feet.',
        breathCue: 'exhale',
      },
      {
        id: 'plank',
        name: 'Plank',
        sanskritName: 'Phalakasana',
        emoji: '🪵',
        duration: 20,
        instruction: 'Shift forward to plank. Shoulders over wrists, body in line.',
        breathCue: 'hold',
      },
      {
        id: 'cobra',
        name: 'Cobra',
        sanskritName: 'Bhujangasana',
        emoji: '🐍',
        duration: 20,
        instruction: 'Lower down, lift chest. Keep elbows close, shoulders back.',
        breathCue: 'inhale',
      },
      {
        id: 'child-pose',
        name: "Child's Pose",
        sanskritName: 'Balasana',
        emoji: '🧒',
        duration: 30,
        instruction: 'Sit back on heels, arms extended. Rest forehead, breathe deeply.',
        breathCue: 'exhale',
      },
      {
        id: 'cat-cow',
        name: 'Cat-Cow',
        sanskritName: 'Marjaryasana-Bitilasana',
        emoji: '🐱',
        duration: 40,
        instruction: 'All fours. Inhale arch back (cow), exhale round spine (cat). Flow 5x.',
      },
      {
        id: 'standing-side-l',
        name: 'Standing Side Stretch',
        sanskritName: 'Parsva Tadasana',
        emoji: '🌊',
        duration: 20,
        instruction: 'Stand tall, reach left arm overhead, lean right. Stretch side body.',
        side: 'left',
      },
      {
        id: 'standing-side-r',
        name: 'Standing Side Stretch',
        sanskritName: 'Parsva Tadasana',
        emoji: '🌊',
        duration: 20,
        instruction: 'Switch sides. Right arm up, lean left.',
        side: 'right',
      },
      {
        id: 'sun-breath',
        name: 'Sun Breath',
        sanskritName: 'Surya Pranayama',
        emoji: '☀️',
        duration: 30,
        instruction: 'Arms up on inhale, fold forward on exhale. Repeat 3 times.',
      },
      {
        id: 'closing-mountain',
        name: 'Mountain Pose',
        sanskritName: 'Tadasana',
        emoji: '🏔️',
        duration: 20,
        instruction: 'Return to mountain. Feel energized and ready for your day.',
        breathCue: 'inhale',
      },
    ],
  },

  // Focus Flow
  {
    id: 'focus-flow',
    name: 'Focus Flow',
    description: 'Center mind for deep work',
    icon: '🎯',
    duration: 7,
    category: 'focus',
    difficulty: 'beginner',
    poses: [
      {
        id: 'easy-seat',
        name: 'Easy Seat',
        sanskritName: 'Sukhasana',
        emoji: '🧘',
        duration: 30,
        instruction: 'Sit cross-legged, spine tall. Set intention for your focus session.',
        breathCue: 'inhale',
      },
      {
        id: 'breath-focus',
        name: 'Breath Awareness',
        sanskritName: 'Pranayama',
        emoji: '💨',
        duration: 40,
        instruction: 'Equal inhale and exhale for 4 counts each. Repeat 5 cycles.',
      },
      {
        id: 'cat-cow-focus',
        name: 'Cat-Cow Flow',
        sanskritName: 'Marjaryasana-Bitilasana',
        emoji: '🐱',
        duration: 40,
        instruction: 'Flow with breath. Clear mental fog with movement.',
      },
      {
        id: 'thread-needle-l',
        name: 'Thread the Needle',
        sanskritName: 'Parsva Balasana',
        emoji: '🪡',
        duration: 30,
        instruction: 'From all fours, reach right arm under body, rest on shoulder.',
        side: 'left',
      },
      {
        id: 'thread-needle-r',
        name: 'Thread the Needle',
        sanskritName: 'Parsva Balasana',
        emoji: '🪡',
        duration: 30,
        instruction: 'Switch sides. Left arm under, right arm up.',
        side: 'right',
      },
      {
        id: 'downdog-focus',
        name: 'Downward Dog',
        sanskritName: 'Adho Mukha Svanasana',
        emoji: '🐕',
        duration: 30,
        instruction: 'Invert to bring blood to brain. Clear and refresh.',
        breathCue: 'exhale',
      },
      {
        id: 'warrior1-r',
        name: 'Warrior I',
        sanskritName: 'Virabhadrasana I',
        emoji: '⚔️',
        duration: 30,
        instruction: 'Step right foot forward, arms up. Ground and empower.',
        side: 'right',
        breathCue: 'inhale',
      },
      {
        id: 'warrior1-l',
        name: 'Warrior I',
        sanskritName: 'Virabhadrasana I',
        emoji: '⚔️',
        duration: 30,
        instruction: 'Switch sides. Left foot forward, arms reach high.',
        side: 'left',
      },
      {
        id: 'tree-r',
        name: 'Tree Pose',
        sanskritName: 'Vrksasana',
        emoji: '🌳',
        duration: 25,
        instruction: 'Stand on left leg, right foot to inner thigh. Find focus point.',
        side: 'right',
        breathCue: 'hold',
      },
      {
        id: 'tree-l',
        name: 'Tree Pose',
        sanskritName: 'Vrksasana',
        emoji: '🌳',
        duration: 25,
        instruction: 'Switch sides. Balance cultivates concentration.',
        side: 'left',
      },
      {
        id: 'seated-meditation',
        name: 'Seated Meditation',
        sanskritName: 'Dhyana',
        emoji: '🧘‍♂️',
        duration: 45,
        instruction: 'Return to seated. Close eyes, focus on breath. Mind is clear and ready.',
        breathCue: 'inhale',
      },
    ],
  },

  // Evening Wind Down
  {
    id: 'evening-restore',
    name: 'Evening Restore',
    description: 'Release the day, prepare for rest',
    icon: '🌙',
    duration: 12,
    category: 'evening',
    difficulty: 'beginner',
    poses: [
      {
        id: 'reclined-butterfly',
        name: 'Reclined Butterfly',
        sanskritName: 'Supta Baddha Konasana',
        emoji: '🦋',
        duration: 60,
        instruction: 'Lie back, soles of feet together, knees open. Arms relaxed. Breathe.',
        breathCue: 'exhale',
      },
      {
        id: 'happy-baby',
        name: 'Happy Baby',
        sanskritName: 'Ananda Balasana',
        emoji: '👶',
        duration: 45,
        instruction: 'Hold outer feet, knees toward armpits. Rock gently side to side.',
      },
      {
        id: 'supine-twist-l',
        name: 'Supine Twist',
        sanskritName: 'Supta Matsyendrasana',
        emoji: '🌀',
        duration: 45,
        instruction: 'Knees to chest, drop to left. Right arm extends. Gaze right.',
        side: 'left',
        breathCue: 'exhale',
      },
      {
        id: 'supine-twist-r',
        name: 'Supine Twist',
        sanskritName: 'Supta Matsyendrasana',
        emoji: '🌀',
        duration: 45,
        instruction: 'Switch sides. Knees drop right, gaze left.',
        side: 'right',
      },
      {
        id: 'legs-wall',
        name: 'Legs Up the Wall',
        sanskritName: 'Viparita Karani',
        emoji: '🦵',
        duration: 90,
        instruction: 'Legs up wall or in air. Arms at sides. Deep restoration.',
        breathCue: 'exhale',
      },
      {
        id: 'figure-four-l',
        name: 'Figure Four Stretch',
        sanskritName: 'Supta Kapotasana',
        emoji: '4️⃣',
        duration: 45,
        instruction: 'Right ankle on left knee. Draw left thigh in. Stretch hip.',
        side: 'left',
      },
      {
        id: 'figure-four-r',
        name: 'Figure Four Stretch',
        sanskritName: 'Supta Kapotasana',
        emoji: '4️⃣',
        duration: 45,
        instruction: 'Switch sides. Left ankle on right knee.',
        side: 'right',
      },
      {
        id: 'knees-chest',
        name: 'Knees to Chest',
        sanskritName: 'Apanasana',
        emoji: '🫂',
        duration: 30,
        instruction: 'Hug knees into chest. Rock gently. Massage lower back.',
        breathCue: 'exhale',
      },
      {
        id: 'savasana',
        name: 'Final Rest',
        sanskritName: 'Savasana',
        emoji: '😴',
        duration: 120,
        instruction: 'Extend fully. Arms and legs relaxed. Release all effort. Simply be.',
        breathCue: 'exhale',
      },
    ],
  },

  // Energy Boost
  {
    id: 'energy-boost',
    name: 'Energy Boost',
    description: 'Quick pick-me-up when tired',
    icon: '⚡',
    duration: 5,
    category: 'energy',
    difficulty: 'intermediate',
    poses: [
      {
        id: 'breath-fire',
        name: 'Breath of Fire',
        sanskritName: 'Kapalabhati',
        emoji: '🔥',
        duration: 30,
        instruction: 'Quick exhales through nose, passive inhales. 20 breaths.',
      },
      {
        id: 'jumping-jacks',
        name: 'Yoga Jumping Jacks',
        sanskritName: 'Dynamic Tadasana',
        emoji: '⭐',
        duration: 30,
        instruction: 'Jump feet wide, arms up. Jump together. 10 times with breath.',
      },
      {
        id: 'chair-pose',
        name: 'Chair Pose',
        sanskritName: 'Utkatasana',
        emoji: '🪑',
        duration: 25,
        instruction: 'Sit back, arms up. Feel the fire in your thighs. Breathe.',
        breathCue: 'hold',
      },
      {
        id: 'warrior2-r',
        name: 'Warrior II',
        sanskritName: 'Virabhadrasana II',
        emoji: '⚔️',
        duration: 25,
        instruction: 'Wide stance, right knee bent, arms extended. Powerful stance.',
        side: 'right',
      },
      {
        id: 'warrior2-l',
        name: 'Warrior II',
        sanskritName: 'Virabhadrasana II',
        emoji: '⚔️',
        duration: 25,
        instruction: 'Switch sides. Feel your strength.',
        side: 'left',
      },
      {
        id: 'reverse-warrior-r',
        name: 'Reverse Warrior',
        sanskritName: 'Viparita Virabhadrasana',
        emoji: '🌈',
        duration: 20,
        instruction: 'From Warrior II, reach right arm back, left arm to sky.',
        side: 'right',
      },
      {
        id: 'reverse-warrior-l',
        name: 'Reverse Warrior',
        sanskritName: 'Viparita Virabhadrasana',
        emoji: '🌈',
        duration: 20,
        instruction: 'Switch sides. Open heart, expand energy.',
        side: 'left',
      },
      {
        id: 'standing-backbend',
        name: 'Standing Backbend',
        sanskritName: 'Anuvittasana',
        emoji: '🌙',
        duration: 15,
        instruction: 'Hands on lower back, gentle arch. Open heart center.',
        breathCue: 'inhale',
      },
      {
        id: 'forward-release',
        name: 'Forward Fold Release',
        sanskritName: 'Uttanasana',
        emoji: '🙇',
        duration: 20,
        instruction: 'Fold forward, shake head yes and no. Release tension.',
        breathCue: 'exhale',
      },
      {
        id: 'victory-pose',
        name: 'Victory Pose',
        sanskritName: 'Urdhva Hastasana',
        emoji: '🏆',
        duration: 15,
        instruction: 'Rise up with power! Arms overhead, face to sky. You are energized!',
        breathCue: 'inhale',
      },
    ],
  },

  // ============================================
  // PREMIUM YOGA SEQUENCES
  // ============================================

  // Deep Relaxation
  {
    id: 'restorative-bliss',
    name: 'Restorative Bliss',
    description: 'Supported poses for deep healing',
    icon: '🛏️',
    duration: 20,
    category: 'relaxation',
    difficulty: 'beginner',
    poses: [
      {
        id: 'supported-child',
        name: 'Supported Child\'s Pose',
        sanskritName: 'Salamba Balasana',
        emoji: '🧒',
        duration: 120,
        instruction: 'Use pillows under chest and head. Melt into support. Breathe deeply.',
        breathCue: 'exhale',
      },
      {
        id: 'supported-twist-l',
        name: 'Supported Twist',
        sanskritName: 'Supta Bharadvajasana',
        emoji: '🌀',
        duration: 90,
        instruction: 'Lie on side with pillow between knees. Let spine spiral gently left.',
        side: 'left',
      },
      {
        id: 'supported-twist-r',
        name: 'Supported Twist',
        sanskritName: 'Supta Bharadvajasana',
        emoji: '🌀',
        duration: 90,
        instruction: 'Switch sides. Pillow between knees, spiral right.',
        side: 'right',
      },
      {
        id: 'legs-chair',
        name: 'Legs on Chair',
        sanskritName: 'Viparita Karani variation',
        emoji: '🪑',
        duration: 120,
        instruction: 'Calves resting on chair seat. Lower back supported. Complete surrender.',
      },
      {
        id: 'supported-bridge',
        name: 'Supported Bridge',
        sanskritName: 'Setu Bandha Sarvangasana',
        emoji: '🌉',
        duration: 90,
        instruction: 'Block under sacrum. Chest opens, heart lifts. Passive backbend.',
        breathCue: 'inhale',
      },
      {
        id: 'reclined-goddess',
        name: 'Reclined Goddess',
        sanskritName: 'Supta Baddha Konasana',
        emoji: '👑',
        duration: 120,
        instruction: 'Pillows under knees. Soles together. Arms open. Heart receives.',
        breathCue: 'exhale',
      },
      {
        id: 'final-savasana',
        name: 'Blissful Rest',
        sanskritName: 'Savasana',
        emoji: '✨',
        duration: 180,
        instruction: 'Cover yourself with blanket. Eye pillow if available. Dissolve completely.',
      },
    ],
  },

  // Sun Salutation
  {
    id: 'sun-salutation',
    name: 'Sun Salutation',
    description: 'Traditional Surya Namaskar A',
    icon: '☀️',
    duration: 8,
    category: 'morning',
    difficulty: 'intermediate',
    poses: [
      {
        id: 'prayer',
        name: 'Prayer Pose',
        sanskritName: 'Pranamasana',
        emoji: '🙏',
        duration: 15,
        instruction: 'Stand tall, palms together at heart. Set intention for practice.',
        breathCue: 'exhale',
      },
      {
        id: 'raised-arms',
        name: 'Raised Arms',
        sanskritName: 'Hasta Uttanasana',
        emoji: '🙌',
        duration: 10,
        instruction: 'Sweep arms overhead, gentle backbend. Reach up and back.',
        breathCue: 'inhale',
      },
      {
        id: 'standing-forward-fold',
        name: 'Standing Forward Fold',
        sanskritName: 'Uttanasana',
        emoji: '🙇',
        duration: 12,
        instruction: 'Fold from hips, release head. Hands to floor or shins.',
        breathCue: 'exhale',
      },
      {
        id: 'half-lift',
        name: 'Half Lift',
        sanskritName: 'Ardha Uttanasana',
        emoji: '📐',
        duration: 8,
        instruction: 'Flat back, fingertips to floor. Lengthen spine forward.',
        breathCue: 'inhale',
      },
      {
        id: 'high-to-low-plank',
        name: 'Four Limbed Staff',
        sanskritName: 'Chaturanga Dandasana',
        emoji: '🪵',
        duration: 10,
        instruction: 'Step back to plank, lower halfway. Elbows hug ribs.',
        breathCue: 'exhale',
      },
      {
        id: 'upward-dog',
        name: 'Upward Facing Dog',
        sanskritName: 'Urdhva Mukha Svanasana',
        emoji: '🐕',
        duration: 12,
        instruction: 'Press through hands, lift chest. Thighs off floor, shoulders back.',
        breathCue: 'inhale',
      },
      {
        id: 'down-dog',
        name: 'Downward Facing Dog',
        sanskritName: 'Adho Mukha Svanasana',
        emoji: '🔻',
        duration: 30,
        instruction: 'Lift hips high, press heels down. Hold for 5 breaths.',
      },
      {
        id: 'half-lift-2',
        name: 'Half Lift',
        sanskritName: 'Ardha Uttanasana',
        emoji: '📐',
        duration: 8,
        instruction: 'Step or jump feet to hands. Flat back, lengthen.',
        breathCue: 'inhale',
      },
      {
        id: 'forward-fold-2',
        name: 'Forward Fold',
        sanskritName: 'Uttanasana',
        emoji: '🙇',
        duration: 10,
        instruction: 'Fold deeply. Release head and neck.',
        breathCue: 'exhale',
      },
      {
        id: 'raised-arms-2',
        name: 'Raised Arms',
        sanskritName: 'Hasta Uttanasana',
        emoji: '🙌',
        duration: 10,
        instruction: 'Rise up, arms overhead. Slight backbend.',
        breathCue: 'inhale',
      },
      {
        id: 'prayer-close',
        name: 'Prayer Pose',
        sanskritName: 'Pranamasana',
        emoji: '🙏',
        duration: 10,
        instruction: 'Hands to heart. One round complete. Begin again or rest.',
        breathCue: 'exhale',
      },
      {
        id: 'repeat-notice',
        name: 'Second Round',
        sanskritName: 'Surya Namaskar',
        emoji: '🔄',
        duration: 120,
        instruction: 'Repeat the full sequence 2-3 more times. Move with breath.',
      },
    ],
  },

  // Hip Opener Flow
  {
    id: 'hip-opener',
    name: 'Hip Freedom',
    description: 'Release deep hip tension',
    icon: '🦋',
    duration: 15,
    category: 'relaxation',
    difficulty: 'intermediate',
    poses: [
      {
        id: 'hip-circles',
        name: 'Hip Circles',
        sanskritName: 'Chakra Sanchalana',
        emoji: '⭕',
        duration: 40,
        instruction: 'All fours, circle hips widely. 10 circles each direction.',
      },
      {
        id: 'low-lunge-hip-r',
        name: 'Low Lunge',
        sanskritName: 'Anjaneyasana',
        emoji: '🦵',
        duration: 45,
        instruction: 'Right foot forward, back knee down. Sink hips, arms reach.',
        side: 'right',
        breathCue: 'inhale',
      },
      {
        id: 'lizard-r',
        name: 'Lizard Pose',
        sanskritName: 'Utthan Pristhasana',
        emoji: '🦎',
        duration: 60,
        instruction: 'Both hands inside right foot. Option to lower to forearms.',
        side: 'right',
        breathCue: 'exhale',
      },
      {
        id: 'half-split-r',
        name: 'Half Split',
        sanskritName: 'Ardha Hanumanasana',
        emoji: '🤸',
        duration: 45,
        instruction: 'Shift hips back, straighten right leg. Fold over leg.',
        side: 'right',
      },
      {
        id: 'pigeon-r',
        name: 'Pigeon Pose',
        sanskritName: 'Eka Pada Rajakapotasana',
        emoji: '🕊️',
        duration: 90,
        instruction: 'Right shin forward, back leg extends. Fold forward or stay upright.',
        side: 'right',
        breathCue: 'exhale',
      },
      {
        id: 'low-lunge-hip-l',
        name: 'Low Lunge',
        sanskritName: 'Anjaneyasana',
        emoji: '🦵',
        duration: 45,
        instruction: 'Left foot forward, back knee down. Sink hips deep.',
        side: 'left',
        breathCue: 'inhale',
      },
      {
        id: 'lizard-l',
        name: 'Lizard Pose',
        sanskritName: 'Utthan Pristhasana',
        emoji: '🦎',
        duration: 60,
        instruction: 'Both hands inside left foot. Breathe into hip.',
        side: 'left',
        breathCue: 'exhale',
      },
      {
        id: 'half-split-l',
        name: 'Half Split',
        sanskritName: 'Ardha Hanumanasana',
        emoji: '🤸',
        duration: 45,
        instruction: 'Shift back, straighten left leg. Fold with flat back.',
        side: 'left',
      },
      {
        id: 'pigeon-l',
        name: 'Pigeon Pose',
        sanskritName: 'Eka Pada Rajakapotasana',
        emoji: '🕊️',
        duration: 90,
        instruction: 'Left shin forward. This is deep work - be patient and breathe.',
        side: 'left',
        breathCue: 'exhale',
      },
      {
        id: 'happy-baby-hip',
        name: 'Happy Baby',
        sanskritName: 'Ananda Balasana',
        emoji: '👶',
        duration: 60,
        instruction: 'On back, hold outer feet. Rock gently. Smile!',
      },
      {
        id: 'reclined-twist-hip',
        name: 'Reclined Twist',
        sanskritName: 'Jathara Parivartanasana',
        emoji: '🌀',
        duration: 60,
        instruction: 'Knees to chest, drop both to right. Left arm extends.',
      },
      {
        id: 'savasana-hip',
        name: 'Integration',
        sanskritName: 'Savasana',
        emoji: '🌟',
        duration: 60,
        instruction: 'Rest and feel the openness in your hips. Integrate the work.',
      },
    ],
  },

  // Core Power
  {
    id: 'core-power',
    name: 'Core Power',
    description: 'Build strength and stability',
    icon: '🔥',
    duration: 12,
    category: 'energy',
    difficulty: 'intermediate',
    poses: [
      {
        id: 'warm-up-breath',
        name: 'Breath of Fire',
        sanskritName: 'Kapalabhati',
        emoji: '💨',
        duration: 30,
        instruction: 'Quick exhales through nose. Belly pumps. 30 breaths.',
      },
      {
        id: 'cat-cow-core',
        name: 'Cat-Cow',
        sanskritName: 'Marjaryasana-Bitilasana',
        emoji: '🐱',
        duration: 30,
        instruction: 'Flow with breath. Warm up the spine. 5 rounds.',
      },
      {
        id: 'plank-hold',
        name: 'Plank Hold',
        sanskritName: 'Phalakasana',
        emoji: '🪵',
        duration: 45,
        instruction: 'Shoulders over wrists. Core engaged. Breathe steadily.',
        breathCue: 'hold',
      },
      {
        id: 'forearm-plank',
        name: 'Forearm Plank',
        sanskritName: 'Makara Adho Mukha Svanasana',
        emoji: '💪',
        duration: 45,
        instruction: 'Lower to forearms. Same intensity. Don\'t let hips sag.',
        breathCue: 'hold',
      },
      {
        id: 'side-plank-r',
        name: 'Side Plank',
        sanskritName: 'Vasisthasana',
        emoji: '📏',
        duration: 30,
        instruction: 'Stack feet or stagger. Right hand down, left arm up. Fire up obliques.',
        side: 'right',
      },
      {
        id: 'side-plank-l',
        name: 'Side Plank',
        sanskritName: 'Vasisthasana',
        emoji: '📏',
        duration: 30,
        instruction: 'Switch sides. Stay strong. Breathe.',
        side: 'left',
      },
      {
        id: 'boat-pose',
        name: 'Boat Pose',
        sanskritName: 'Navasana',
        emoji: '⛵',
        duration: 30,
        instruction: 'Balance on sit bones. Legs lifted, arms parallel. Core fires.',
        breathCue: 'hold',
      },
      {
        id: 'low-boat',
        name: 'Low Boat',
        sanskritName: 'Ardha Navasana',
        emoji: '🚣',
        duration: 20,
        instruction: 'Lower halfway. Hover. This is where strength builds.',
      },
      {
        id: 'boat-lifts',
        name: 'Boat Lifts',
        sanskritName: 'Navasana Flow',
        emoji: '🔄',
        duration: 40,
        instruction: 'High boat to low boat. 10 reps. Controlled movement.',
      },
      {
        id: 'bicycle-crunches',
        name: 'Bicycle Crunches',
        sanskritName: 'Dynamic Core',
        emoji: '🚴',
        duration: 40,
        instruction: 'Elbow to opposite knee. Alternate sides. 20 total.',
      },
      {
        id: 'dead-bug',
        name: 'Dead Bug',
        sanskritName: 'Core Stabilization',
        emoji: '🪲',
        duration: 40,
        instruction: 'Back flat, opposite arm/leg extend. Alternate. 16 reps.',
      },
      {
        id: 'locust',
        name: 'Locust Pose',
        sanskritName: 'Salabhasana',
        emoji: '🦗',
        duration: 30,
        instruction: 'Belly down, lift everything. Arms back, legs up. Back strength.',
        breathCue: 'inhale',
      },
      {
        id: 'childs-rest',
        name: 'Child\'s Pose Rest',
        sanskritName: 'Balasana',
        emoji: '🧒',
        duration: 30,
        instruction: 'Rest and recover. You earned it.',
        breathCue: 'exhale',
      },
      {
        id: 'core-savasana',
        name: 'Final Rest',
        sanskritName: 'Savasana',
        emoji: '🌟',
        duration: 60,
        instruction: 'Feel your strong core. It supports you in everything you do.',
      },
    ],
  },

  // Balance Practice
  {
    id: 'balance-flow',
    name: 'Balance & Poise',
    description: 'Improve stability and focus',
    icon: '⚖️',
    duration: 10,
    category: 'focus',
    difficulty: 'intermediate',
    poses: [
      {
        id: 'mountain-balance',
        name: 'Mountain Pose',
        sanskritName: 'Tadasana',
        emoji: '🏔️',
        duration: 20,
        instruction: 'Find your center. Weight even on both feet. Lift from crown.',
        breathCue: 'inhale',
      },
      {
        id: 'tree-balance-r',
        name: 'Tree Pose',
        sanskritName: 'Vrksasana',
        emoji: '🌳',
        duration: 45,
        instruction: 'Right foot to inner thigh or calf. Never on knee. Find a drishti.',
        side: 'right',
      },
      {
        id: 'tree-balance-l',
        name: 'Tree Pose',
        sanskritName: 'Vrksasana',
        emoji: '🌳',
        duration: 45,
        instruction: 'Left foot up. Arms overhead or at heart. Root down to rise up.',
        side: 'left',
      },
      {
        id: 'eagle-r',
        name: 'Eagle Pose',
        sanskritName: 'Garudasana',
        emoji: '🦅',
        duration: 35,
        instruction: 'Wrap right leg over left. Right arm under left. Squeeze and balance.',
        side: 'right',
      },
      {
        id: 'eagle-l',
        name: 'Eagle Pose',
        sanskritName: 'Garudasana',
        emoji: '🦅',
        duration: 35,
        instruction: 'Switch sides. Left leg over, left arm under. Focus intently.',
        side: 'left',
      },
      {
        id: 'warrior3-r',
        name: 'Warrior III',
        sanskritName: 'Virabhadrasana III',
        emoji: '✈️',
        duration: 30,
        instruction: 'Standing on right leg, extend left back. Arms forward. Fly!',
        side: 'right',
        breathCue: 'hold',
      },
      {
        id: 'warrior3-l',
        name: 'Warrior III',
        sanskritName: 'Virabhadrasana III',
        emoji: '✈️',
        duration: 30,
        instruction: 'Standing on left leg. Right leg back. Strong and steady.',
        side: 'left',
        breathCue: 'hold',
      },
      {
        id: 'dancer-r',
        name: 'Dancer Pose',
        sanskritName: 'Natarajasana',
        emoji: '💃',
        duration: 30,
        instruction: 'Hold right ankle with right hand. Kick back, reach forward.',
        side: 'right',
      },
      {
        id: 'dancer-l',
        name: 'Dancer Pose',
        sanskritName: 'Natarajasana',
        emoji: '💃',
        duration: 30,
        instruction: 'Switch sides. Grace and strength combined.',
        side: 'left',
      },
      {
        id: 'half-moon-r',
        name: 'Half Moon',
        sanskritName: 'Ardha Chandrasana',
        emoji: '🌙',
        duration: 30,
        instruction: 'Right hand down, left leg lifts. Stack hips. Open like a star.',
        side: 'right',
      },
      {
        id: 'half-moon-l',
        name: 'Half Moon',
        sanskritName: 'Ardha Chandrasana',
        emoji: '🌙',
        duration: 30,
        instruction: 'Other side. Find your expression of this pose.',
        side: 'left',
      },
      {
        id: 'balance-close',
        name: 'Standing Meditation',
        sanskritName: 'Samasthiti',
        emoji: '🧘',
        duration: 40,
        instruction: 'Return to standing. Close eyes. Feel your improved balance.',
      },
    ],
  },

  // Stress Relief
  {
    id: 'stress-relief',
    name: 'Stress Relief',
    description: 'Release anxiety and tension',
    icon: '🌿',
    duration: 15,
    category: 'relaxation',
    difficulty: 'beginner',
    poses: [
      {
        id: 'seated-breathing',
        name: 'Seated Breathing',
        sanskritName: 'Sukhasana Pranayama',
        emoji: '🌬️',
        duration: 60,
        instruction: 'Cross-legged seat. Long exhales. Let the day fall away.',
        breathCue: 'exhale',
      },
      {
        id: 'gentle-neck',
        name: 'Neck Release',
        sanskritName: 'Greeva Chalana',
        emoji: '😌',
        duration: 45,
        instruction: 'Ear to shoulder each side. Chin to chest. Gentle circles.',
      },
      {
        id: 'shoulder-release',
        name: 'Shoulder Rolls',
        sanskritName: 'Skandha Chakra',
        emoji: '🔄',
        duration: 30,
        instruction: 'Big circles forward, then back. Release holding patterns.',
      },
      {
        id: 'cat-cow-slow',
        name: 'Slow Cat-Cow',
        sanskritName: 'Marjaryasana-Bitilasana',
        emoji: '🐱',
        duration: 60,
        instruction: 'Move slower than you think. Feel each vertebra.',
      },
      {
        id: 'puppy-pose',
        name: 'Puppy Pose',
        sanskritName: 'Uttana Shishosana',
        emoji: '🐶',
        duration: 60,
        instruction: 'Hips stay over knees. Walk hands forward, melt heart down.',
        breathCue: 'exhale',
      },
      {
        id: 'wide-child',
        name: 'Wide Child\'s Pose',
        sanskritName: 'Balasana',
        emoji: '🧒',
        duration: 90,
        instruction: 'Knees wide, big toes touch. Breathe into back body.',
        breathCue: 'exhale',
      },
      {
        id: 'supine-butterfly',
        name: 'Reclined Butterfly',
        sanskritName: 'Supta Baddha Konasana',
        emoji: '🦋',
        duration: 90,
        instruction: 'On back, soles together. Let knees fall open. Heart opens.',
      },
      {
        id: 'hug-knees',
        name: 'Knees to Chest',
        sanskritName: 'Apanasana',
        emoji: '🫂',
        duration: 60,
        instruction: 'Hug knees gently. Rock side to side. Self-soothing.',
      },
      {
        id: 'supine-twist-stress-l',
        name: 'Supine Twist',
        sanskritName: 'Supta Matsyendrasana',
        emoji: '🌀',
        duration: 60,
        instruction: 'Knees to left. Right arm extends. Twist wrings out tension.',
        side: 'left',
      },
      {
        id: 'supine-twist-stress-r',
        name: 'Supine Twist',
        sanskritName: 'Supta Matsyendrasana',
        emoji: '🌀',
        duration: 60,
        instruction: 'Knees to right. Left arm extends. Breathe deeply.',
        side: 'right',
      },
      {
        id: 'legs-up-wall-stress',
        name: 'Legs Up Wall',
        sanskritName: 'Viparita Karani',
        emoji: '🦶',
        duration: 120,
        instruction: 'Scoot close to wall. Legs vertical. Ultimate stress relief.',
        breathCue: 'exhale',
      },
      {
        id: 'final-savasana-stress',
        name: 'Deep Rest',
        sanskritName: 'Savasana',
        emoji: '☁️',
        duration: 120,
        instruction: 'Complete surrender. You are safe. All is well.',
      },
    ],
  },

  // Back Care
  {
    id: 'back-care',
    name: 'Back Care',
    description: 'Strengthen and heal your spine',
    icon: '🦴',
    duration: 12,
    category: 'desk',
    difficulty: 'beginner',
    poses: [
      {
        id: 'spinal-breathing',
        name: 'Spinal Breath',
        sanskritName: 'Dirga Swasam',
        emoji: '🌊',
        duration: 40,
        instruction: 'Lie down. Breathe into low back, mid back, upper back. Full spine breath.',
        breathCue: 'inhale',
      },
      {
        id: 'pelvic-tilts',
        name: 'Pelvic Tilts',
        sanskritName: 'Chakravakasana',
        emoji: '🔄',
        duration: 40,
        instruction: 'On back, feet flat. Tilt pelvis up (flatten back), then arch. 10 reps.',
      },
      {
        id: 'bridge-lifts',
        name: 'Bridge Lifts',
        sanskritName: 'Setu Bandhasana',
        emoji: '🌉',
        duration: 60,
        instruction: 'Lift hips, roll up vertebra by vertebra. Hold at top, lower slowly.',
        breathCue: 'inhale',
      },
      {
        id: 'cat-cow-back',
        name: 'Cat-Cow',
        sanskritName: 'Marjaryasana-Bitilasana',
        emoji: '🐱',
        duration: 50,
        instruction: 'Articulate each section of spine. Move slowly and mindfully.',
      },
      {
        id: 'bird-dog-r',
        name: 'Bird Dog',
        sanskritName: 'Dandayamana Bharmanasana',
        emoji: '🐦',
        duration: 30,
        instruction: 'Right arm forward, left leg back. Core stable. Hold and breathe.',
        side: 'right',
      },
      {
        id: 'bird-dog-l',
        name: 'Bird Dog',
        sanskritName: 'Dandayamana Bharmanasana',
        emoji: '🐦',
        duration: 30,
        instruction: 'Switch sides. Keep spine neutral. Build stability.',
        side: 'left',
      },
      {
        id: 'sphinx',
        name: 'Sphinx Pose',
        sanskritName: 'Salamba Bhujangasana',
        emoji: '🦁',
        duration: 45,
        instruction: 'Forearms on floor, gentle backbend. Strengthens low back.',
        breathCue: 'inhale',
      },
      {
        id: 'cobra-back',
        name: 'Baby Cobra',
        sanskritName: 'Bhujangasana',
        emoji: '🐍',
        duration: 30,
        instruction: 'Hands beside ribs, lift just a few inches. Use back muscles, not arms.',
        breathCue: 'inhale',
      },
      {
        id: 'locust-back',
        name: 'Locust',
        sanskritName: 'Salabhasana',
        emoji: '🦗',
        duration: 30,
        instruction: 'Lift legs and chest. Arms back. Strengthen entire back body.',
      },
      {
        id: 'thread-needle-back-l',
        name: 'Thread the Needle',
        sanskritName: 'Parsva Balasana',
        emoji: '🪡',
        duration: 40,
        instruction: 'Right arm reaches under. Rest on shoulder. Twist and release.',
        side: 'left',
      },
      {
        id: 'thread-needle-back-r',
        name: 'Thread the Needle',
        sanskritName: 'Parsva Balasana',
        emoji: '🪡',
        duration: 40,
        instruction: 'Other side. Left arm under. Breathe into upper back.',
        side: 'right',
      },
      {
        id: 'childs-back',
        name: 'Child\'s Pose',
        sanskritName: 'Balasana',
        emoji: '🧒',
        duration: 60,
        instruction: 'Counter-pose. Let spine lengthen. Breathe into back body.',
        breathCue: 'exhale',
      },
      {
        id: 'savasana-back',
        name: 'Final Rest',
        sanskritName: 'Savasana',
        emoji: '✨',
        duration: 60,
        instruction: 'Feel your spine supported. It works so hard for you. Rest now.',
      },
    ],
  },

  // Evening Wind Down
  {
    id: 'evening-wind-down',
    name: 'Evening Wind Down',
    description: 'Gentle release before bed',
    icon: '🌙',
    duration: 12,
    category: 'evening',
    difficulty: 'beginner',
    poses: [
      {
        id: 'easy-seat-evening',
        name: 'Easy Seat',
        sanskritName: 'Sukhasana',
        emoji: '🧘',
        duration: 30,
        instruction: 'Sit comfortably. Close your eyes. Let go of the day.',
        breathCue: 'exhale',
      },
      {
        id: 'neck-release',
        name: 'Gentle Neck Stretches',
        sanskritName: 'Greeva Sanchalana',
        emoji: '💆',
        duration: 40,
        instruction: 'Drop right ear to right shoulder. Hold. Then left. Release all tension.',
      },
      {
        id: 'cat-cow-evening',
        name: 'Cat-Cow Flow',
        sanskritName: 'Marjaryasana-Bitilasana',
        emoji: '🐱',
        duration: 50,
        instruction: 'Slow, gentle movement. Sync with breath. Release spinal tension.',
      },
      {
        id: 'childs-pose-evening',
        name: 'Child\'s Pose',
        sanskritName: 'Balasana',
        emoji: '🧒',
        duration: 60,
        instruction: 'Forehead down. Arms extended or back. Surrender into rest.',
        breathCue: 'exhale',
      },
      {
        id: 'legs-up-wall',
        name: 'Legs Up the Wall',
        sanskritName: 'Viparita Karani',
        emoji: '🦵',
        duration: 90,
        instruction: 'Scoot hips close to wall. Legs up. Arms out. Deeply restorative.',
        breathCue: 'exhale',
      },
      {
        id: 'supine-twist-evening-r',
        name: 'Supine Twist',
        sanskritName: 'Supta Matsyendrasana',
        emoji: '🌀',
        duration: 60,
        instruction: 'Knees fall right, arms in T. Turn head left. Gentle twist for spine.',
        side: 'right',
      },
      {
        id: 'supine-twist-evening-l',
        name: 'Supine Twist',
        sanskritName: 'Supta Matsyendrasana',
        emoji: '🌀',
        duration: 60,
        instruction: 'Knees fall left, head turns right. Release and breathe.',
        side: 'left',
      },
      {
        id: 'happy-baby-evening',
        name: 'Happy Baby',
        sanskritName: 'Ananda Balasana',
        emoji: '👶',
        duration: 50,
        instruction: 'Grab outside of feet. Knees wide. Rock gently side to side.',
      },
      {
        id: 'savasana-evening',
        name: 'Corpse Pose',
        sanskritName: 'Savasana',
        emoji: '💤',
        duration: 120,
        instruction: 'Let your body be completely heavy. You have nowhere to be. Just rest.',
        breathCue: 'exhale',
      },
    ],
  },

  // Hip Opener Flow
  {
    id: 'hip-opener-flow',
    name: 'Hip Opener Flow',
    description: 'Release tension in hips and lower back',
    icon: '🦋',
    duration: 15,
    category: 'relaxation',
    difficulty: 'intermediate',
    poses: [
      {
        id: 'butterfly',
        name: 'Butterfly Pose',
        sanskritName: 'Baddha Konasana',
        emoji: '🦋',
        duration: 60,
        instruction: 'Soles of feet together. Knees fall open. Fold forward gently.',
        breathCue: 'exhale',
      },
      {
        id: 'wide-leg-forward-fold',
        name: 'Wide-Leg Forward Fold',
        sanskritName: 'Prasarita Padottanasana',
        emoji: '🙇',
        duration: 50,
        instruction: 'Legs wide. Fold forward, hands to floor or blocks. Breathe into hips.',
        breathCue: 'exhale',
      },
      {
        id: 'lizard-pose-r',
        name: 'Lizard Pose',
        sanskritName: 'Utthan Pristhasana',
        emoji: '🦎',
        duration: 60,
        instruction: 'Low lunge. Right foot in. Both hands inside front foot. Deep hip opener.',
        side: 'right',
      },
      {
        id: 'lizard-pose-l',
        name: 'Lizard Pose',
        sanskritName: 'Utthan Pristhasana',
        emoji: '🦎',
        duration: 60,
        instruction: 'Switch sides. Left foot forward. Breathe into left hip.',
        side: 'left',
      },
      {
        id: 'pigeon-r',
        name: 'Pigeon Pose',
        sanskritName: 'Eka Pada Rajakapotasana',
        emoji: '🕊️',
        duration: 90,
        instruction: 'Right shin forward, left leg back. Walk hands forward. Breathe.',
        side: 'right',
        breathCue: 'exhale',
      },
      {
        id: 'pigeon-l',
        name: 'Pigeon Pose',
        sanskritName: 'Eka Pada Rajakapotasana',
        emoji: '🕊️',
        duration: 90,
        instruction: 'Left shin forward. Hold. Emotional release may happen. Allow it.',
        side: 'left',
        breathCue: 'exhale',
      },
      {
        id: 'figure-four-r',
        name: 'Figure Four',
        sanskritName: 'Sucirandhrasana',
        emoji: '4️⃣',
        duration: 50,
        instruction: 'On back. Right ankle on left knee. Pull left thigh in. Hip stretch.',
        side: 'right',
      },
      {
        id: 'figure-four-l',
        name: 'Figure Four',
        sanskritName: 'Sucirandhrasana',
        emoji: '4️⃣',
        duration: 50,
        instruction: 'Switch sides. Left ankle on right knee. Breathe.',
        side: 'left',
      },
      {
        id: 'reclined-twist-hip',
        name: 'Reclined Twist',
        sanskritName: 'Supta Matsyendrasana',
        emoji: '🌀',
        duration: 60,
        instruction: 'Both knees to chest, drop right. Arms wide. Complete the hip opening.',
      },
      {
        id: 'savasana-hip',
        name: 'Final Rest',
        sanskritName: 'Savasana',
        emoji: '✨',
        duration: 90,
        instruction: 'Notice how your hips feel. Spacious. Open. Free.',
      },
    ],
  },

  // Power Yoga
  {
    id: 'power-yoga',
    name: 'Power Yoga',
    description: 'Build strength and heat',
    icon: '🔥',
    duration: 15,
    category: 'energy',
    difficulty: 'advanced',
    poses: [
      {
        id: 'sun-salute-power',
        name: 'Sun Salutations',
        sanskritName: 'Surya Namaskar',
        emoji: '☀️',
        duration: 90,
        instruction: 'Flow through 5 rounds of Sun Salutation A. Build heat. Move with breath.',
      },
      {
        id: 'warrior-1-power-r',
        name: 'Warrior I',
        sanskritName: 'Virabhadrasana I',
        emoji: '⚔️',
        duration: 40,
        instruction: 'Right foot forward, back heel down. Arms up. Strong legs, open heart.',
        side: 'right',
        breathCue: 'inhale',
      },
      {
        id: 'warrior-2-power-r',
        name: 'Warrior II',
        sanskritName: 'Virabhadrasana II',
        emoji: '⚔️',
        duration: 40,
        instruction: 'Open hips, arms extend. Gaze over front hand. Embody strength.',
        side: 'right',
      },
      {
        id: 'side-angle-r',
        name: 'Extended Side Angle',
        sanskritName: 'Utthita Parsvakonasana',
        emoji: '📐',
        duration: 35,
        instruction: 'Forearm to thigh, top arm reaches. Long line from foot to fingertips.',
        side: 'right',
      },
      {
        id: 'warrior-1-power-l',
        name: 'Warrior I',
        sanskritName: 'Virabhadrasana I',
        emoji: '⚔️',
        duration: 40,
        instruction: 'Switch. Left foot forward. Strong foundation.',
        side: 'left',
        breathCue: 'inhale',
      },
      {
        id: 'warrior-2-power-l',
        name: 'Warrior II',
        sanskritName: 'Virabhadrasana II',
        emoji: '⚔️',
        duration: 40,
        instruction: 'Left warrior II. Feel your power.',
        side: 'left',
      },
      {
        id: 'side-angle-l',
        name: 'Extended Side Angle',
        sanskritName: 'Utthita Parsvakonasana',
        emoji: '📐',
        duration: 35,
        instruction: 'Left side angle. Breathe into the stretch.',
        side: 'left',
      },
      {
        id: 'chair-pose',
        name: 'Chair Pose',
        sanskritName: 'Utkatasana',
        emoji: '💪',
        duration: 40,
        instruction: 'Sit back, arms up. Thighs working. Core engaged. You\'re strong.',
        breathCue: 'hold',
      },
      {
        id: 'crow-pose',
        name: 'Crow Pose',
        sanskritName: 'Bakasana',
        emoji: '🦅',
        duration: 30,
        instruction: 'Hands down, knees on arms, lean forward. Lift feet. Or just try!',
      },
      {
        id: 'plank-hold',
        name: 'Plank Hold',
        sanskritName: 'Phalakasana',
        emoji: '🪵',
        duration: 45,
        instruction: 'Strong line. Core engaged. Breathe through the challenge.',
        breathCue: 'hold',
      },
      {
        id: 'side-plank-r',
        name: 'Side Plank',
        sanskritName: 'Vasisthasana',
        emoji: '📐',
        duration: 30,
        instruction: 'Roll to right side. Stack feet or modify. Top arm reaches up.',
        side: 'right',
      },
      {
        id: 'side-plank-l',
        name: 'Side Plank',
        sanskritName: 'Vasisthasana',
        emoji: '📐',
        duration: 30,
        instruction: 'Left side. Find your edge. You can do hard things.',
        side: 'left',
      },
      {
        id: 'boat-pose',
        name: 'Boat Pose',
        sanskritName: 'Navasana',
        emoji: '⛵',
        duration: 35,
        instruction: 'Sit, lift legs, arms forward. Core power. Hold steady.',
        breathCue: 'hold',
      },
      {
        id: 'cool-down-fold',
        name: 'Forward Fold',
        sanskritName: 'Uttanasana',
        emoji: '🙇',
        duration: 45,
        instruction: 'Cool down. Fold forward. Let head hang. You earned this.',
        breathCue: 'exhale',
      },
      {
        id: 'savasana-power',
        name: 'Final Rest',
        sanskritName: 'Savasana',
        emoji: '💤',
        duration: 120,
        instruction: 'You worked hard. Rest completely. Feel your strength.',
      },
    ],
  },

  // Shoulder & Upper Back Release
  {
    id: 'shoulder-release',
    name: 'Shoulder & Neck Release',
    description: 'Perfect for desk workers',
    icon: '💆',
    duration: 8,
    category: 'desk',
    difficulty: 'beginner',
    poses: [
      {
        id: 'neck-stretch-shoulder',
        name: 'Neck Stretches',
        sanskritName: 'Greeva Sanchalana',
        emoji: '👆',
        duration: 40,
        instruction: 'Ear to shoulder, hold 10 sec each side. Then gentle chin circles.',
      },
      {
        id: 'shoulder-rolls-release',
        name: 'Shoulder Rolls',
        sanskritName: 'Skandha Chakra',
        emoji: '🔄',
        duration: 30,
        instruction: 'Big circles backward 5x, forward 5x. Release everything.',
      },
      {
        id: 'eagle-arms-shoulder',
        name: 'Eagle Arms',
        sanskritName: 'Garudasana Arms',
        emoji: '🦅',
        duration: 35,
        instruction: 'Wrap arms, press palms. Lift elbows. Feel upper back stretch.',
      },
      {
        id: 'cow-face-arms-r',
        name: 'Cow Face Arms',
        sanskritName: 'Gomukhasana Arms',
        emoji: '🐄',
        duration: 30,
        instruction: 'Right arm up, bend, left from below. Try to clasp. Or use strap.',
        side: 'right',
      },
      {
        id: 'cow-face-arms-l',
        name: 'Cow Face Arms',
        sanskritName: 'Gomukhasana Arms',
        emoji: '🐄',
        duration: 30,
        instruction: 'Switch sides. Left arm up. Deep shoulder opener.',
        side: 'left',
      },
      {
        id: 'thread-needle-shoulder-r',
        name: 'Thread the Needle',
        sanskritName: 'Parsva Balasana',
        emoji: '🪡',
        duration: 45,
        instruction: 'All fours. Right arm threads under, rest on shoulder. Breathe into right shoulder blade.',
        side: 'right',
      },
      {
        id: 'thread-needle-shoulder-l',
        name: 'Thread the Needle',
        sanskritName: 'Parsva Balasana',
        emoji: '🪡',
        duration: 45,
        instruction: 'Left arm threads under. Release carries tension here.',
        side: 'left',
      },
      {
        id: 'puppy-pose',
        name: 'Puppy Pose',
        sanskritName: 'Uttana Shishosana',
        emoji: '🐕',
        duration: 60,
        instruction: 'Walk hands forward, chest melts down. Heart opener. Forehead to mat.',
        breathCue: 'exhale',
      },
      {
        id: 'childs-shoulder',
        name: 'Child\'s Pose',
        sanskritName: 'Balasana',
        emoji: '🧒',
        duration: 45,
        instruction: 'Rest. Arms extended. Breathe into entire upper back. Relief.',
        breathCue: 'exhale',
      },
    ],
  },

  // Flexibility Flow
  {
    id: 'flexibility-flow',
    name: 'Flexibility Flow',
    description: 'Increase range of motion',
    icon: '🤸',
    duration: 12,
    category: 'relaxation',
    difficulty: 'intermediate',
    poses: [
      {
        id: 'standing-forward-flex',
        name: 'Standing Forward Fold',
        sanskritName: 'Uttanasana',
        emoji: '🙇',
        duration: 50,
        instruction: 'Hang. Bend knees generously. Let spine lengthen. Breathe.',
        breathCue: 'exhale',
      },
      {
        id: 'pyramid-pose-r',
        name: 'Pyramid Pose',
        sanskritName: 'Parsvottanasana',
        emoji: '🔺',
        duration: 45,
        instruction: 'Right foot forward, hips square. Fold over front leg. Hamstring stretch.',
        side: 'right',
        breathCue: 'exhale',
      },
      {
        id: 'pyramid-pose-l',
        name: 'Pyramid Pose',
        sanskritName: 'Parsvottanasana',
        emoji: '🔺',
        duration: 45,
        instruction: 'Left leg. Breathe, soften, lengthen.',
        side: 'left',
        breathCue: 'exhale',
      },
      {
        id: 'low-lunge-quad-r',
        name: 'Low Lunge Quad Stretch',
        sanskritName: 'Anjaneyasana Variation',
        emoji: '🦵',
        duration: 45,
        instruction: 'Low lunge, grab back foot. Pull heel to glute. Quad stretch.',
        side: 'right',
      },
      {
        id: 'low-lunge-quad-l',
        name: 'Low Lunge Quad Stretch',
        sanskritName: 'Anjaneyasana Variation',
        emoji: '🦵',
        duration: 45,
        instruction: 'Other leg. Open hip flexor and quad.',
        side: 'left',
      },
      {
        id: 'splits-prep-r',
        name: 'Half Splits',
        sanskritName: 'Ardha Hanumanasana',
        emoji: '🤸',
        duration: 60,
        instruction: 'Right leg straight, fold over it. Eventual goal: full splits. For now, breathe here.',
        side: 'right',
      },
      {
        id: 'splits-prep-l',
        name: 'Half Splits',
        sanskritName: 'Ardha Hanumanasana',
        emoji: '🤸',
        duration: 60,
        instruction: 'Left leg. Never force. Flexibility comes with time and patience.',
        side: 'left',
      },
      {
        id: 'straddle-fold',
        name: 'Wide-Angle Seated Fold',
        sanskritName: 'Upavistha Konasana',
        emoji: '🦵',
        duration: 60,
        instruction: 'Legs wide, sit tall, walk hands forward. Inner thigh stretch.',
        breathCue: 'exhale',
      },
      {
        id: 'forward-fold-seated',
        name: 'Seated Forward Fold',
        sanskritName: 'Paschimottanasana',
        emoji: '🙇',
        duration: 60,
        instruction: 'Legs together, fold. Hamstrings, spine, mind - all release.',
        breathCue: 'exhale',
      },
      {
        id: 'reclined-hand-to-toe-r',
        name: 'Reclined Hand to Big Toe',
        sanskritName: 'Supta Padangusthasana',
        emoji: '🦶',
        duration: 50,
        instruction: 'On back, right leg up. Grab foot or use strap. Gentle pull.',
        side: 'right',
      },
      {
        id: 'reclined-hand-to-toe-l',
        name: 'Reclined Hand to Big Toe',
        sanskritName: 'Supta Padangusthasana',
        emoji: '🦶',
        duration: 50,
        instruction: 'Left leg. Breathe, relax, open.',
        side: 'left',
      },
      {
        id: 'savasana-flex',
        name: 'Final Rest',
        sanskritName: 'Savasana',
        emoji: '✨',
        duration: 90,
        instruction: 'Feel more open, more spacious. Flexibility is freedom.',
      },
    ],
  },
];

// Hoisted outside component — zero re-allocation
const YOGA_CATEGORIES: { id: YogaSequence['category'] | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: 'All', icon: '✨' },
  { id: 'morning', label: 'Morning', icon: '🌅' },
  { id: 'desk', label: 'Desk', icon: '💼' },
  { id: 'focus', label: 'Focus', icon: '🎯' },
  { id: 'energy', label: 'Energy', icon: '⚡' },
  { id: 'evening', label: 'Evening', icon: '🌙' },
];

const YOGA_CARD_HEIGHT = 102;

// Memoized card — prevents full list re-render on unrelated state changes
const SequenceCard = memo(function SequenceCard({
  sequence,
  onPress,
}: {
  sequence: YogaSequence;
  onPress: (s: YogaSequence) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.sequenceCard}
      onPress={() => onPress(sequence)}
      activeOpacity={0.8}
    >
      <View style={styles.cardIcon}>
        <Text style={styles.cardIconText}>{sequence.icon}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{sequence.name}</Text>
        <Text style={styles.cardDescription}>{sequence.description}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardDuration}>{sequence.duration} min</Text>
          <Text style={styles.cardPoses}>{sequence.poses.length} poses</Text>
          <View style={styles.difficultyBadge}>
            <Text style={styles.difficultyText}>{sequence.difficulty}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.cardArrow}>›</Text>
    </TouchableOpacity>
  );
});

interface YogaFlowProps {
  sequence?: YogaSequence;
  onComplete?: () => void;
  onCancel?: () => void;
  showLibrary?: boolean;
}

export function YogaFlow({
  sequence: initialSequence,
  onComplete,
  onCancel,
  showLibrary = true,
}: YogaFlowProps) {
  const [selectedSequence, setSelectedSequence] = useState<YogaSequence | null>(
    initialSequence || null
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [poseTimeRemaining, setPoseTimeRemaining] = useState(0);
  const [totalTimeRemaining, setTotalTimeRemaining] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<YogaSequence['category'] | 'all'>('all');

  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentPose = selectedSequence?.poses[currentPoseIndex];

  const getTotalDuration = (seq: YogaSequence) =>
    seq.poses.reduce((sum, pose) => sum + pose.duration, 0);

  const startSession = useCallback(() => {
    if (!selectedSequence) return;

    setIsPlaying(true);
    setCurrentPoseIndex(0);
    setPoseTimeRemaining(selectedSequence.poses[0].duration);
    setTotalTimeRemaining(getTotalDuration(selectedSequence));
    haptics.medium();

    // Start background glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 3000, useNativeDriver: true }),
      ])
    ).start();
  }, [selectedSequence, glowAnim]);

  const stopSession = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setCurrentPoseIndex(0);
    setPoseTimeRemaining(0);
    glowAnim.stopAnimation();
    glowAnim.setValue(0);
    onCancel?.();
  }, [onCancel, glowAnim]);

  // Progress animation when pose changes
  useEffect(() => {
    if (!isPlaying || !currentPose) return;

    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: currentPose.duration * 1000,
      useNativeDriver: false,
    }).start();

    // Scale animation for pose transition
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    haptics.light();
  }, [currentPoseIndex, isPlaying, currentPose, progressAnim, scaleAnim]);

  // Timer logic
  useEffect(() => {
    if (!isPlaying || !selectedSequence) return;

    timerRef.current = setInterval(() => {
      setPoseTimeRemaining(prev => {
        if (prev <= 1) {
          const nextIndex = currentPoseIndex + 1;
          if (nextIndex >= selectedSequence.poses.length) {
            clearInterval(timerRef.current!);
            setIsPlaying(false);
            haptics.success();
            onComplete?.();
            return 0;
          }

          setCurrentPoseIndex(nextIndex);
          Animated.sequence([
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 150,
              useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 150,
              useNativeDriver: true,
            }),
          ]).start();

          return selectedSequence.poses[nextIndex].duration;
        }
        return prev - 1;
      });

      setTotalTimeRemaining(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, selectedSequence, currentPoseIndex, onComplete, fadeAnim]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredSequences = useMemo(
    () => selectedCategory === 'all'
      ? YOGA_SEQUENCES
      : YOGA_SEQUENCES.filter(s => s.category === selectedCategory),
    [selectedCategory]
  );

  const handleSelectSequence = useCallback((s: YogaSequence) => {
    setSelectedSequence(s);
  }, []);

  const renderSequenceCard = useCallback(({ item }: { item: YogaSequence }) => (
    <SequenceCard sequence={item} onPress={handleSelectSequence} />
  ), [handleSelectSequence]);

  const seqKeyExtractor = useCallback((item: YogaSequence) => item.id, []);

  const getSeqItemLayout = useCallback((_: any, index: number) => ({
    length: YOGA_CARD_HEIGHT,
    offset: YOGA_CARD_HEIGHT * index,
    index,
  }), []);

  // Active session view
  if (isPlaying && selectedSequence && currentPose) {
    const progressWidth = progressAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%'],
    });

    return (
      <View style={styles.sessionContainer}>
        {/* Dark immersive background glow */}
        <Animated.View style={[styles.backgroundGlow, { opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.6] }) }]} />

        {/* Timer header */}
        <View style={styles.sessionHeader}>
          <Text style={styles.sequenceName}>{selectedSequence.name}</Text>
          <Text style={styles.timerText}>{formatTime(totalTimeRemaining)}</Text>
        </View>

        {/* Pose display - same orb pattern as MeditationSession */}
        <Animated.View
          style={[
            styles.poseContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.poseOrb}>
            <Text style={styles.poseEmoji}>{currentPose.emoji}</Text>
          </View>
          <Text style={styles.poseName}>{currentPose.name}</Text>
          <Text style={styles.poseSanskrit}>{currentPose.sanskritName}</Text>
          {currentPose.side && (
            <View style={styles.sideBadge}>
              <Text style={styles.sideText}>
                {currentPose.side === 'left' ? '← Left Side' : '→ Right Side'}
              </Text>
            </View>
          )}
        </Animated.View>

        {/* Instruction - same as MeditationSession instructionContainer */}
        <Animated.View style={[styles.instructionBox, { opacity: fadeAnim }]}>
          <Text style={styles.instructionText}>{currentPose.instruction}</Text>
          {currentPose.breathCue && (
            <Text style={styles.breathCueText}>
              {currentPose.breathCue === 'inhale' && '⬆ Breathe In'}
              {currentPose.breathCue === 'exhale' && '⬇ Breathe Out'}
              {currentPose.breathCue === 'hold' && '⏸ Hold'}
            </Text>
          )}
        </Animated.View>

        {/* Pose progress bar */}
        <View style={styles.poseProgressContainer}>
          <Animated.View style={[styles.poseProgressFill, { width: progressWidth }]} />
        </View>
        <Text style={styles.poseTimeText}>{poseTimeRemaining}s</Text>

        {/* Sequence progress dots */}
        <View style={styles.sequenceProgress}>
          <View style={styles.progressDots}>
            {selectedSequence.poses.slice(0, 15).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.progressDot,
                  i < currentPoseIndex && styles.progressDotComplete,
                  i === currentPoseIndex && styles.progressDotActive,
                ]}
              />
            ))}
            {selectedSequence.poses.length > 15 && (
              <Text style={styles.moreDots}>+{selectedSequence.poses.length - 15}</Text>
            )}
          </View>
        </View>

        {/* Stop button */}
        <TouchableOpacity style={styles.stopButton} onPress={stopSession}>
          <Text style={styles.stopButtonText}>End Practice</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Library view
  if (showLibrary && !selectedSequence) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Yoga</Text>
          <Text style={styles.subtitle}>Move, breathe, transform</Text>
        </View>

        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryRow}
        >
          {YOGA_CATEGORIES.map(cat => (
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

        {/* Sequence cards — FlatList for virtualized smooth scroll */}
        <FlatList
          data={filteredSequences}
          renderItem={renderSequenceCard}
          keyExtractor={seqKeyExtractor}
          getItemLayout={getSeqItemLayout}
          style={styles.libraryScroll}
          contentContainerStyle={styles.libraryContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={Platform.OS !== 'web'}
          windowSize={7}
          maxToRenderPerBatch={8}
          initialNumToRender={8}
        />
      </View>
    );
  }

  // Selected sequence preview
  if (selectedSequence && !isPlaying) {
    return (
      <ScrollView
        style={styles.previewScroll}
        contentContainerStyle={styles.previewContainer}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setSelectedSequence(null)}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.previewIcon}>
          <Text style={styles.previewIconText}>{selectedSequence.icon}</Text>
        </View>

        <Text style={styles.previewTitle}>{selectedSequence.name}</Text>
        <Text style={styles.previewDescription}>{selectedSequence.description}</Text>

        <View style={styles.previewMeta}>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{selectedSequence.duration}</Text>
            <Text style={styles.metaLabel}>minutes</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{selectedSequence.poses.length}</Text>
            <Text style={styles.metaLabel}>poses</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={[styles.metaValue, { textTransform: 'capitalize' }]}>
              {selectedSequence.difficulty}
            </Text>
            <Text style={styles.metaLabel}>level</Text>
          </View>
        </View>

        {/* Pose preview */}
        <View style={styles.posePreview}>
          <Text style={styles.posePreviewTitle}>Poses in this flow:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.posePreviewRow}>
              {selectedSequence.poses.map((pose, i) => (
                <View key={i} style={styles.posePreviewItem}>
                  <Text style={styles.posePreviewEmoji}>{pose.emoji}</Text>
                  <Text style={styles.posePreviewName} numberOfLines={1}>
                    {pose.name}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        <TouchableOpacity style={styles.startButton} onPress={startSession}>
          <Text style={styles.startButtonText}>Begin Practice</Text>
        </TouchableOpacity>

        <Text style={styles.tipText}>
          Find a clear space and comfortable clothing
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
    backgroundColor: BRAND.pinkSubtle,
    borderWidth: 1,
    borderColor: BRAND.pink,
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
    color: BRAND.pink,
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
  sequenceCard: {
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
    backgroundColor: BRAND.pinkSubtle,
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
  cardPoses: {
    fontSize: 12,
    color: COLORS.textTertiary,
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
    marginBottom: SPACING.lg,
  },
  backButtonText: {
    fontSize: 16,
    color: BRAND.pink,
    fontWeight: '500',
  },
  previewIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: BRAND.pinkSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  previewIconText: {
    fontSize: 48,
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
    marginBottom: SPACING.lg,
  },
  previewMeta: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  metaItem: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  metaValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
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
  posePreview: {
    width: '100%',
    marginBottom: SPACING.xl,
  },
  posePreviewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  posePreviewRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  posePreviewItem: {
    alignItems: 'center',
    width: 60,
  },
  posePreviewEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  posePreviewName: {
    fontSize: 10,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: BRAND.pink,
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
    backgroundColor: BRAND.pink,
  },
  sessionHeader: {
    position: 'absolute',
    top: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: SPACING.lg,
  },
  sequenceName: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  timerText: {
    fontSize: 18,
    fontWeight: '300',
    color: 'rgba(255,255,255,0.9)',
    fontVariant: ['tabular-nums'],
  },
  poseContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl * 2,
  },
  poseOrb: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  poseEmoji: {
    fontSize: 64,
  },
  poseName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  poseSanskrit: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    fontStyle: 'italic',
    marginTop: 4,
  },
  sideBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginTop: SPACING.sm,
  },
  sideText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  instructionBox: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  instructionText: {
    fontSize: 18,
    fontWeight: '400',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 28,
  },
  breathCueText: {
    fontSize: 15,
    fontWeight: '600',
    color: BRAND.blue,
    marginTop: SPACING.md,
  },
  poseProgressContainer: {
    width: '80%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  poseProgressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  poseTimeText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: SPACING.lg,
    fontVariant: ['tabular-nums'],
  },
  sequenceProgress: {
    position: 'absolute',
    bottom: 90,
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: SPACING.sm,
  },
  progressDots: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 280,
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressDotComplete: {
    backgroundColor: BRAND.pink,
  },
  progressDotActive: {
    backgroundColor: '#FFFFFF',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  moreDots: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    marginLeft: 4,
  },
  stopButton: {
    position: 'absolute',
    bottom: 40,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  stopButtonText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
  },
});

export { YOGA_SEQUENCES };
