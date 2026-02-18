/**
 * Time Capsule - Messages to Your Future Self
 *
 * Features:
 * - Create time capsules with messages, photos, and goals
 * - Schedule delivery for specific dates or milestones
 * - Beautiful capsule animations
 * - Emotional moment when opening capsules
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  Platform,
  Easing,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Capsule Types
export type CapsuleType = 'encouragement' | 'reflection' | 'goal' | 'gratitude' | 'memory';

interface CapsuleTypeConfig {
  id: CapsuleType;
  name: string;
  icon: string;
  color: string;
  gradient: [string, string];
  prompt: string;
}

const CAPSULE_TYPES: CapsuleTypeConfig[] = [
  {
    id: 'encouragement',
    name: 'Encouragement',
    icon: '💪',
    color: '#FF6B6B',
    gradient: ['#FF6B6B', '#FF8E53'],
    prompt: 'Write words of encouragement for your future self...',
  },
  {
    id: 'reflection',
    name: 'Reflection',
    icon: '🪞',
    color: '#A55EEA',
    gradient: ['#A55EEA', '#D1A3FF'],
    prompt: 'What lessons have you learned that you want to remember?',
  },
  {
    id: 'goal',
    name: 'Goal Check',
    icon: '🎯',
    color: '#00D9FF',
    gradient: ['#00D9FF', '#0088CC'],
    prompt: 'What goal do you want your future self to have achieved?',
  },
  {
    id: 'gratitude',
    name: 'Gratitude',
    icon: '🙏',
    color: '#34C759',
    gradient: ['#34C759', '#30D158'],
    prompt: 'What are you grateful for right now?',
  },
  {
    id: 'memory',
    name: 'Memory',
    icon: '📸',
    color: '#FFD700',
    gradient: ['#FFD700', '#FFA500'],
    prompt: 'Capture this moment for your future self...',
  },
];

// Delivery Options
export type DeliveryTrigger = 'date' | 'streak' | 'sessions' | 'random';

interface DeliveryOption {
  id: DeliveryTrigger;
  name: string;
  icon: string;
  description: string;
}

const DELIVERY_OPTIONS: DeliveryOption[] = [
  { id: 'date', name: 'Specific Date', icon: '📅', description: 'Choose when to receive it' },
  { id: 'streak', name: 'Streak Milestone', icon: '🔥', description: 'Unlock at streak goal' },
  { id: 'sessions', name: 'Session Count', icon: '⏱️', description: 'After X focus sessions' },
  { id: 'random', name: 'Surprise Me', icon: '🎲', description: 'Random future delivery' },
];

// Capsule Data
interface TimeCapsuleData {
  id: string;
  type: CapsuleType;
  message: string;
  createdAt: Date;
  deliveryTrigger: DeliveryTrigger;
  deliveryDate?: Date;
  deliveryStreak?: number;
  deliverySessions?: number;
  isOpened: boolean;
  openedAt?: Date;
  mood?: string;
  photo?: string;
}

// ============================================
// ANIMATED CAPSULE COMPONENT
// ============================================

interface AnimatedCapsuleProps {
  type: CapsuleTypeConfig;
  size?: number;
  isSealed?: boolean;
  onPress?: () => void;
}

function AnimatedCapsule({ type, size = 100, isSealed = true, onPress }: AnimatedCapsuleProps) {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.5)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Float animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Subtle rotation
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 0.02,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: -0.02,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const rotation = rotateAnim.interpolate({
    inputRange: [-0.02, 0.02],
    outputRange: ['-5deg', '5deg'],
  });

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} disabled={!onPress}>
      <Animated.View
        style={[
          styles.capsuleContainer,
          {
            transform: [
              { translateY: floatAnim },
              { rotate: rotation },
            ],
          },
        ]}
      >
        {/* Glow effect */}
        <Animated.View
          style={[
            styles.capsuleGlow,
            {
              width: size * 1.3,
              height: size * 1.3,
              borderRadius: size * 0.65,
              backgroundColor: type.color,
              opacity: glowAnim.interpolate({
                inputRange: [0.5, 1],
                outputRange: [0.2, 0.4],
              }),
            },
          ]}
        />

        {/* Main capsule */}
        <LinearGradient
          colors={type.gradient}
          style={[
            styles.capsule,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={[styles.capsuleIcon, { fontSize: size * 0.4 }]}>
            {type.icon}
          </Text>

          {isSealed && (
            <View style={styles.sealedBadge}>
              <Ionicons name="lock-closed" size={14} color="#fff" />
            </View>
          )}
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ============================================
// CAPSULE CARD COMPONENT
// ============================================

interface CapsuleCardProps {
  capsule: TimeCapsuleData;
  typeConfig: CapsuleTypeConfig;
  onOpen: () => void;
}

function CapsuleCard({ capsule, typeConfig, onOpen }: CapsuleCardProps) {
  const canOpen = !capsule.isOpened && isDeliveryReady(capsule);

  const getDeliveryStatus = () => {
    if (capsule.isOpened) {
      return `Opened ${formatDate(capsule.openedAt!)}`;
    }
    if (canOpen) {
      return 'Ready to open!';
    }
    switch (capsule.deliveryTrigger) {
      case 'date':
        return `Unlocks ${formatDate(capsule.deliveryDate!)}`;
      case 'streak':
        return `Unlocks at ${capsule.deliveryStreak} day streak`;
      case 'sessions':
        return `Unlocks after ${capsule.deliverySessions} sessions`;
      case 'random':
        return 'Surprise delivery';
    }
  };

  return (
    <TouchableOpacity
      style={[styles.capsuleCard, canOpen && styles.capsuleCardReady]}
      onPress={canOpen ? onOpen : undefined}
      activeOpacity={canOpen ? 0.9 : 1}
    >
      <LinearGradient
        colors={capsule.isOpened ? ['#2a2a3a', '#1a1a2a'] : typeConfig.gradient}
        style={styles.capsuleCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.capsuleCardIcon}>
          <Text style={styles.capsuleCardEmoji}>{typeConfig.icon}</Text>
        </View>

        <View style={styles.capsuleCardContent}>
          <Text style={styles.capsuleCardType}>{typeConfig.name}</Text>
          <Text style={styles.capsuleCardDate}>
            Created {formatDate(capsule.createdAt)}
          </Text>
          <Text style={[
            styles.capsuleCardStatus,
            canOpen && styles.capsuleCardStatusReady,
          ]}>
            {getDeliveryStatus()}
          </Text>
        </View>

        {capsule.isOpened ? (
          <Ionicons name="checkmark-circle" size={24} color="rgba(255,255,255,0.3)" />
        ) : canOpen ? (
          <View style={styles.openBadge}>
            <Ionicons name="gift" size={20} color="#fff" />
          </View>
        ) : (
          <Ionicons name="lock-closed" size={20} color="rgba(255,255,255,0.5)" />
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// CREATE CAPSULE MODAL
// ============================================

interface CreateCapsuleModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (capsule: Omit<TimeCapsuleData, 'id' | 'createdAt' | 'isOpened'>) => void;
}

export function CreateCapsuleModal({ visible, onClose, onSave }: CreateCapsuleModalProps) {
  const [step, setStep] = useState<'type' | 'message' | 'delivery' | 'confirm'>('type');
  const [selectedType, setSelectedType] = useState<CapsuleType | null>(null);
  const [message, setMessage] = useState('');
  const [deliveryTrigger, setDeliveryTrigger] = useState<DeliveryTrigger>('date');
  const [deliveryDate, setDeliveryDate] = useState<Date>(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  );
  const [deliveryStreak, setDeliveryStreak] = useState(30);
  const [deliverySessions, setDeliverySessions] = useState(50);

  const typeConfig = selectedType
    ? CAPSULE_TYPES.find(t => t.id === selectedType)
    : null;

  const handleSave = () => {
    if (!selectedType || !message.trim()) return;

    onSave({
      type: selectedType,
      message: message.trim(),
      deliveryTrigger,
      deliveryDate: deliveryTrigger === 'date' ? deliveryDate : undefined,
      deliveryStreak: deliveryTrigger === 'streak' ? deliveryStreak : undefined,
      deliverySessions: deliveryTrigger === 'sessions' ? deliverySessions : undefined,
    });

    // Reset
    setStep('type');
    setSelectedType(null);
    setMessage('');
    setDeliveryTrigger('date');
    onClose();
  };

  const renderStep = () => {
    switch (step) {
      case 'type':
        return (
          <View style={styles.createStep}>
            <Text style={styles.createStepTitle}>Choose Capsule Type</Text>
            <Text style={styles.createStepSubtitle}>
              What kind of message do you want to send?
            </Text>

            <View style={styles.typeGrid}>
              {CAPSULE_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.typeOption,
                    selectedType === type.id && styles.typeOptionSelected,
                  ]}
                  onPress={() => setSelectedType(type.id)}
                >
                  <LinearGradient
                    colors={selectedType === type.id ? type.gradient : ['#2a2a3a', '#1a1a2a']}
                    style={styles.typeOptionGradient}
                  >
                    <Text style={styles.typeOptionIcon}>{type.icon}</Text>
                    <Text style={styles.typeOptionName}>{type.name}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.nextButton, !selectedType && styles.nextButtonDisabled]}
              onPress={() => selectedType && setStep('message')}
              disabled={!selectedType}
            >
              <Text style={styles.nextButtonText}>Next</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        );

      case 'message':
        return (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.createStep}
          >
            <TouchableOpacity style={styles.backButton} onPress={() => setStep('type')}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.createStepTitle}>Write Your Message</Text>
            <Text style={styles.createStepSubtitle}>
              {typeConfig?.prompt}
            </Text>

            <View style={styles.messageContainer}>
              <AnimatedCapsule type={typeConfig!} size={80} />

              <TextInput
                style={styles.messageInput}
                multiline
                placeholder="Dear future me..."
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={message}
                onChangeText={setMessage}
                maxLength={500}
              />

              <Text style={styles.characterCount}>
                {message.length}/500
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.nextButton, !message.trim() && styles.nextButtonDisabled]}
              onPress={() => message.trim() && setStep('delivery')}
              disabled={!message.trim()}
            >
              <Text style={styles.nextButtonText}>Next</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </KeyboardAvoidingView>
        );

      case 'delivery':
        return (
          <View style={styles.createStep}>
            <TouchableOpacity style={styles.backButton} onPress={() => setStep('message')}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.createStepTitle}>When Should It Arrive?</Text>
            <Text style={styles.createStepSubtitle}>
              Choose when your future self will receive this
            </Text>

            <View style={styles.deliveryOptions}>
              {DELIVERY_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.deliveryOption,
                    deliveryTrigger === option.id && styles.deliveryOptionSelected,
                  ]}
                  onPress={() => setDeliveryTrigger(option.id)}
                >
                  <Text style={styles.deliveryOptionIcon}>{option.icon}</Text>
                  <View style={styles.deliveryOptionContent}>
                    <Text style={styles.deliveryOptionName}>{option.name}</Text>
                    <Text style={styles.deliveryOptionDescription}>
                      {option.description}
                    </Text>
                  </View>
                  {deliveryTrigger === option.id && (
                    <Ionicons name="checkmark-circle" size={24} color={BRAND.blue} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Delivery configuration */}
            {deliveryTrigger === 'streak' && (
              <View style={styles.deliveryConfig}>
                <Text style={styles.deliveryConfigLabel}>Streak Goal</Text>
                <View style={styles.streakPicker}>
                  {[7, 14, 30, 60, 100].map((days) => (
                    <TouchableOpacity
                      key={days}
                      style={[
                        styles.streakOption,
                        deliveryStreak === days && styles.streakOptionSelected,
                      ]}
                      onPress={() => setDeliveryStreak(days)}
                    >
                      <Text style={[
                        styles.streakOptionText,
                        deliveryStreak === days && styles.streakOptionTextSelected,
                      ]}>
                        {days}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {deliveryTrigger === 'sessions' && (
              <View style={styles.deliveryConfig}>
                <Text style={styles.deliveryConfigLabel}>Sessions Goal</Text>
                <View style={styles.streakPicker}>
                  {[10, 25, 50, 100, 200].map((sessions) => (
                    <TouchableOpacity
                      key={sessions}
                      style={[
                        styles.streakOption,
                        deliverySessions === sessions && styles.streakOptionSelected,
                      ]}
                      onPress={() => setDeliverySessions(sessions)}
                    >
                      <Text style={[
                        styles.streakOptionText,
                        deliverySessions === sessions && styles.streakOptionTextSelected,
                      ]}>
                        {sessions}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.nextButton}
              onPress={() => setStep('confirm')}
            >
              <Text style={styles.nextButtonText}>Next</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        );

      case 'confirm':
        return (
          <View style={styles.createStep}>
            <TouchableOpacity style={styles.backButton} onPress={() => setStep('delivery')}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.createStepTitle}>Seal Your Capsule</Text>
            <Text style={styles.createStepSubtitle}>
              Once sealed, you can't open it until the unlock condition is met
            </Text>

            <View style={styles.confirmPreview}>
              <AnimatedCapsule type={typeConfig!} size={120} />

              <View style={styles.confirmDetails}>
                <View style={styles.confirmRow}>
                  <Ionicons name="chatbubble" size={16} color="rgba(255,255,255,0.5)" />
                  <Text style={styles.confirmText} numberOfLines={2}>
                    "{message.substring(0, 50)}..."
                  </Text>
                </View>

                <View style={styles.confirmRow}>
                  <Ionicons name="time" size={16} color="rgba(255,255,255,0.5)" />
                  <Text style={styles.confirmText}>
                    {getDeliveryDescription(deliveryTrigger, deliveryDate, deliveryStreak, deliverySessions)}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.sealButton}
              onPress={handleSave}
            >
              <LinearGradient
                colors={typeConfig?.gradient || [BRAND.blue, BRAND.pink]}
                style={styles.sealGradient}
              >
                <Ionicons name="lock-closed" size={20} color="#fff" />
                <Text style={styles.sealText}>Seal Capsule</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        );
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <BlurView intensity={90} style={styles.modalBlur}>
          <View style={styles.createModal}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>

            {renderStep()}
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

// ============================================
// OPEN CAPSULE CELEBRATION
// ============================================

interface OpenCapsuleCelebrationProps {
  visible: boolean;
  capsule: TimeCapsuleData;
  typeConfig: CapsuleTypeConfig;
  onClose: () => void;
}

export function OpenCapsuleCelebration({
  visible,
  capsule,
  typeConfig,
  onClose,
}: OpenCapsuleCelebrationProps) {
  const [isOpening, setIsOpening] = useState(true);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      setIsOpening(true);
      scaleAnim.setValue(0);
      return;
    }

    // Opening animation
    setTimeout(() => {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.timing(sparkleAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
      ]).start();

      setIsOpening(false);
    }, 1500);
  }, [visible]);

  const sparkleRotation = sparkleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.celebrationOverlay}>
        <LinearGradient
          colors={['rgba(0,0,0,0.9)', typeConfig.color + '40', 'rgba(0,0,0,0.9)']}
          style={styles.celebrationGradient}
        >
          {isOpening ? (
            // Opening animation
            <View style={styles.openingContainer}>
              <AnimatedCapsule type={typeConfig} size={150} isSealed={false} />
              <Text style={styles.openingText}>Opening your time capsule...</Text>
            </View>
          ) : (
            // Message reveal
            <Animated.View
              style={[
                styles.messageReveal,
                { transform: [{ scale: scaleAnim }] },
              ]}
            >
              {/* Sparkle background */}
              <Animated.View
                style={[
                  styles.sparkleRing,
                  { transform: [{ rotate: sparkleRotation }] },
                ]}
              >
                {[...Array(8)].map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.sparkle,
                      {
                        transform: [
                          { rotate: `${i * 45}deg` },
                          { translateY: -120 },
                        ],
                      },
                    ]}
                  >
                    <Text style={styles.sparkleIcon}>✨</Text>
                  </View>
                ))}
              </Animated.View>

              {/* Header */}
              <View style={styles.celebrationHeader}>
                <Text style={styles.celebrationEmoji}>{typeConfig.icon}</Text>
                <Text style={styles.celebrationTitle}>From Past You</Text>
                <Text style={styles.celebrationDate}>
                  Written {formatDate(capsule.createdAt)}
                </Text>
              </View>

              {/* Message */}
              <View style={[styles.messageBox, { borderColor: typeConfig.color }]}>
                <Text style={styles.messageText}>"{capsule.message}"</Text>
              </View>

              {/* Close button */}
              <TouchableOpacity style={styles.celebrationClose} onPress={onClose}>
                <LinearGradient
                  colors={typeConfig.gradient}
                  style={styles.celebrationCloseGradient}
                >
                  <Ionicons name="heart" size={20} color="#fff" />
                  <Text style={styles.celebrationCloseText}>Beautiful</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          )}
        </LinearGradient>
      </View>
    </Modal>
  );
}

// ============================================
// MAIN TIME CAPSULE SCREEN
// ============================================

interface TimeCapsuleScreenProps {
  capsules: TimeCapsuleData[];
  onClose?: () => void;
  onCreateCapsule: (capsule: Omit<TimeCapsuleData, 'id' | 'createdAt' | 'isOpened'>) => void;
  onOpenCapsule: (id: string) => void;
}

export function TimeCapsuleScreen({
  capsules,
  onClose,
  onCreateCapsule,
  onOpenCapsule,
}: TimeCapsuleScreenProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [openingCapsule, setOpeningCapsule] = useState<TimeCapsuleData | null>(null);

  const pendingCapsules = capsules.filter(c => !c.isOpened);
  const openedCapsules = capsules.filter(c => c.isOpened);
  const readyToOpen = pendingCapsules.filter(c => isDeliveryReady(c));

  const handleOpenCapsule = (capsule: TimeCapsuleData) => {
    setOpeningCapsule(capsule);
    onOpenCapsule(capsule.id);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0a0a14', '#1a1a2e', '#2a1a3a']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Time Capsules</Text>
          <TouchableOpacity
            onPress={() => setShowCreate(true)}
            style={styles.headerButton}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Ready to Open */}
          {readyToOpen.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Ready to Open! 🎁</Text>
              <View style={styles.readySection}>
                {readyToOpen.map((capsule) => {
                  const typeConfig = CAPSULE_TYPES.find(t => t.id === capsule.type)!;
                  return (
                    <TouchableOpacity
                      key={capsule.id}
                      style={styles.readyCapsule}
                      onPress={() => handleOpenCapsule(capsule)}
                    >
                      <AnimatedCapsule type={typeConfig} size={100} isSealed={false} />
                      <Text style={styles.readyCapsuleName}>{typeConfig.name}</Text>
                      <Text style={styles.readyCapsuleDate}>
                        From {formatDate(capsule.createdAt)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* Pending */}
          {pendingCapsules.filter(c => !isDeliveryReady(c)).length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Sealed Capsules 🔒</Text>
              {pendingCapsules
                .filter(c => !isDeliveryReady(c))
                .map((capsule) => {
                  const typeConfig = CAPSULE_TYPES.find(t => t.id === capsule.type)!;
                  return (
                    <CapsuleCard
                      key={capsule.id}
                      capsule={capsule}
                      typeConfig={typeConfig}
                      onOpen={() => {}}
                    />
                  );
                })}
            </>
          )}

          {/* Opened */}
          {openedCapsules.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Memories 📖</Text>
              {openedCapsules.map((capsule) => {
                const typeConfig = CAPSULE_TYPES.find(t => t.id === capsule.type)!;
                return (
                  <CapsuleCard
                    key={capsule.id}
                    capsule={capsule}
                    typeConfig={typeConfig}
                    onOpen={() => setOpeningCapsule(capsule)}
                  />
                );
              })}
            </>
          )}

          {/* Empty State */}
          {capsules.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💌</Text>
              <Text style={styles.emptyTitle}>No Time Capsules Yet</Text>
              <Text style={styles.emptyText}>
                Send a message to your future self!
              </Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => setShowCreate(true)}
              >
                <LinearGradient
                  colors={[BRAND.blue, BRAND.pink]}
                  style={styles.emptyButtonGradient}
                >
                  <Ionicons name="add" size={20} color="#fff" />
                  <Text style={styles.emptyButtonText}>Create Capsule</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </LinearGradient>

      {/* Create Modal */}
      <CreateCapsuleModal
        visible={showCreate}
        onClose={() => setShowCreate(false)}
        onSave={onCreateCapsule}
      />

      {/* Opening Celebration */}
      {openingCapsule && (
        <OpenCapsuleCelebration
          visible={!!openingCapsule}
          capsule={openingCapsule}
          typeConfig={CAPSULE_TYPES.find(t => t.id === openingCapsule.type)!}
          onClose={() => setOpeningCapsule(null)}
        />
      )}
    </View>
  );
}

// ============================================
// COMPACT WIDGET
// ============================================

interface TimeCapsuleWidgetProps {
  capsuleCount: number;
  readyCount: number;
  onPress?: () => void;
}

export function TimeCapsuleWidget({ capsuleCount, readyCount, onPress }: TimeCapsuleWidgetProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={['#2a1a3a', '#1a1a2e', '#0a0a14']}
        style={styles.widget}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.widgetContent}>
          <View style={styles.widgetLeft}>
            <Text style={styles.widgetIcon}>💌</Text>
          </View>
          <View style={styles.widgetCenter}>
            <Text style={styles.widgetTitle}>Time Capsules</Text>
            <Text style={styles.widgetSubtitle}>
              {capsuleCount} sealed • {readyCount} ready
            </Text>
          </View>
          {readyCount > 0 && (
            <View style={styles.widgetBadge}>
              <Text style={styles.widgetBadgeText}>{readyCount}</Text>
            </View>
          )}
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function formatDate(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return `${diff} days ago`;
  if (diff < 30) return `${Math.floor(diff / 7)} weeks ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

function isDeliveryReady(capsule: TimeCapsuleData): boolean {
  if (capsule.isOpened) return false;

  switch (capsule.deliveryTrigger) {
    case 'date':
      return capsule.deliveryDate ? new Date() >= capsule.deliveryDate : false;
    case 'streak':
      // Would check actual streak in production
      return false;
    case 'sessions':
      // Would check actual session count in production
      return false;
    case 'random':
      // Random chance each day
      return Math.random() < 0.1;
    default:
      return false;
  }
}

function getDeliveryDescription(
  trigger: DeliveryTrigger,
  date?: Date,
  streak?: number,
  sessions?: number
): string {
  switch (trigger) {
    case 'date':
      return date ? `Opens on ${date.toLocaleDateString()}` : 'Date not set';
    case 'streak':
      return `Opens at ${streak} day streak`;
    case 'sessions':
      return `Opens after ${sessions} sessions`;
    case 'random':
      return 'Random surprise delivery';
  }
}

// ============================================
// EXPORTS
// ============================================

export { CAPSULE_TYPES, DELIVERY_OPTIONS };
export type { TimeCapsuleData, CapsuleTypeConfig, DeliveryOption };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.select({ ios: 60, default: 40 }),
    paddingBottom: SPACING.md,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },

  // Capsule
  capsuleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  capsuleGlow: {
    position: 'absolute',
  },
  capsule: {
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  capsuleIcon: {},
  sealedBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Capsule Card
  capsuleCard: {
    marginBottom: SPACING.md,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  capsuleCardReady: {
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  capsuleCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  capsuleCardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  capsuleCardEmoji: {
    fontSize: 28,
  },
  capsuleCardContent: {
    flex: 1,
  },
  capsuleCardType: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  capsuleCardDate: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  capsuleCardStatus: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xxs,
  },
  capsuleCardStatusReady: {
    color: '#FFD700',
    fontWeight: '600',
  },
  openBadge: {
    backgroundColor: '#FFD700',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Ready Section
  readySection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    justifyContent: 'center',
  },
  readyCapsule: {
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.xl,
    width: (SCREEN_WIDTH - SPACING.lg * 3) / 2,
  },
  readyCapsuleName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
    marginTop: SPACING.sm,
  },
  readyCapsuleDate: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBlur: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  createModal: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingTop: SPACING.lg,
    paddingBottom: Platform.select({ ios: 40, default: 20 }),
    maxHeight: '90%',
    minHeight: '60%',
  },
  closeButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  createStep: {
    paddingHorizontal: SPACING.lg,
    flex: 1,
  },
  createStepTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: '#fff',
    marginBottom: SPACING.sm,
  },
  createStepSubtitle: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: SPACING.xl,
  },

  // Type Grid
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  typeOption: {
    width: (SCREEN_WIDTH - SPACING.lg * 3 - SPACING.md) / 2,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  typeOptionSelected: {
    borderWidth: 2,
    borderColor: '#fff',
  },
  typeOptionGradient: {
    padding: SPACING.md,
    alignItems: 'center',
  },
  typeOptionIcon: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  typeOptionName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },

  // Message Input
  messageContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  messageInput: {
    width: '100%',
    minHeight: 150,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    color: '#fff',
    fontSize: FONT_SIZES.body,
    textAlignVertical: 'top',
  },
  characterCount: {
    alignSelf: 'flex-end',
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.4)',
    marginTop: SPACING.xs,
  },

  // Delivery Options
  deliveryOptions: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  deliveryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.lg,
  },
  deliveryOptionSelected: {
    backgroundColor: 'rgba(0,122,255,0.2)',
    borderWidth: 1,
    borderColor: BRAND.blue,
  },
  deliveryOptionIcon: {
    fontSize: 28,
    marginRight: SPACING.md,
  },
  deliveryOptionContent: {
    flex: 1,
  },
  deliveryOptionName: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  deliveryOptionDescription: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  deliveryConfig: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  deliveryConfigLabel: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: SPACING.sm,
  },
  streakPicker: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  streakOption: {
    flex: 1,
    padding: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  streakOptionSelected: {
    backgroundColor: BRAND.blue,
  },
  streakOptionText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  streakOptionTextSelected: {
    color: '#fff',
  },

  // Confirm
  confirmPreview: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  confirmDetails: {
    width: '100%',
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
  },
  confirmText: {
    flex: 1,
    fontSize: FONT_SIZES.body,
    color: '#fff',
    marginLeft: SPACING.sm,
  },

  // Buttons
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    marginTop: 'auto',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginRight: SPACING.sm,
  },
  sealButton: {
    marginTop: 'auto',
  },
  sealGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  sealText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },

  // Celebration
  celebrationOverlay: {
    flex: 1,
  },
  celebrationGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  openingContainer: {
    alignItems: 'center',
  },
  openingText: {
    fontSize: FONT_SIZES.title3,
    color: '#fff',
    marginTop: SPACING.xl,
  },
  messageReveal: {
    width: '100%',
    alignItems: 'center',
  },
  sparkleRing: {
    position: 'absolute',
    width: 240,
    height: 240,
  },
  sparkle: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -10,
    marginTop: -10,
  },
  sparkleIcon: {
    fontSize: 20,
  },
  celebrationHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  celebrationEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  celebrationTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: '#fff',
  },
  celebrationDate: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.6)',
    marginTop: SPACING.xs,
  },
  messageBox: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    marginBottom: SPACING.xl,
  },
  messageText: {
    fontSize: FONT_SIZES.title3,
    color: '#fff',
    fontStyle: 'italic',
    lineHeight: 28,
    textAlign: 'center',
  },
  celebrationClose: {
    width: '100%',
  },
  celebrationCloseGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  celebrationCloseText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: SPACING.xl,
  },
  emptyButton: {},
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
  },
  emptyButtonText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },

  // Widget
  widget: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  widgetContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  widgetLeft: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  widgetIcon: {
    fontSize: 28,
  },
  widgetCenter: {
    flex: 1,
  },
  widgetTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  widgetSubtitle: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  widgetBadge: {
    backgroundColor: '#FF3B30',
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
    marginRight: SPACING.sm,
  },
  widgetBadgeText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '700',
    color: '#fff',
  },
});
