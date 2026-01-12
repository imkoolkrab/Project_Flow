import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useSession } from '../hooks/useSession';
import { useStore } from '../hooks/useStore';
import { ChatMessage } from '../types';
import { generateId } from '../utils/formatTime';
import { useChatAI } from '../hooks/useAI';

// Quick action buttons for common queries
const QUICK_ACTIONS = [
  { label: 'How am I doing?', icon: '📊' },
  { label: 'Give me a tip', icon: '💡' },
  { label: 'I\'m struggling', icon: '😔' },
  { label: 'Best time to focus?', icon: '⏰' },
  { label: 'My streak', icon: '🔥' },
];

export function CoachScreen() {
  const [messages, setMessages] = useStore<ChatMessage[]>('coachMessages', []);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const { stats, sessions } = useSession();
  const [dailyGoal] = useStore<number>('dailyGoal', 60);
  const hasInitialized = useRef(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Use the new AI chat hook
  const { generateResponse, profile, insights } = useChatAI(sessions, stats.streak, dailyGoal);

  // Initial message - only run once on mount
  useEffect(() => {
    if (!hasInitialized.current && messages.length === 0) {
      hasInitialized.current = true;
      const hour = new Date().getHours();
      const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

      // Personalized initial message based on profile
      let introMessage = `${greeting}! 👋 I'm your AI focus coach powered by on-device intelligence.`;

      if (profile && profile.focusMaturityLevel !== 'beginner') {
        introMessage += `\n\nYou're at ${profile.focusMaturityLevel} level with a ${Math.round(profile.completionRate * 100)}% completion rate.`;
      }

      if (stats.streak > 0) {
        introMessage += `\n\n🔥 Your ${stats.streak}-day streak is going strong!`;
      }

      if (insights.length > 0) {
        introMessage += `\n\n💡 I have ${insights.length} insights about your focus patterns. Ask me "how am I doing?" to learn more.`;
      } else {
        introMessage += `\n\nHow can I help you focus better today?`;
      }

      setMessages([{
        id: generateId(),
        sender: 'ai',
        text: introMessage,
        timestamp: new Date().toISOString(),
      }]);
    }
  }, [messages.length, setMessages, profile, insights, stats.streak]);

  const sendMessage = useCallback((customText?: string) => {
    const textToSend = customText || input.trim();
    if (!textToSend) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Add user message
    const userMessage: ChatMessage = {
      id: generateId(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    if (!customText) setInput('');
    setIsTyping(true);

    // Use the new AI-powered response generation
    setTimeout(() => {
      const aiResponse: ChatMessage = {
        id: generateId(),
        sender: 'ai',
        text: generateResponse(textToSend),
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 600 + Math.random() * 500);
  }, [input, generateResponse, setMessages]);

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isTyping]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        {/* Header */}
        <View style={styles.header}>
          <View
            style={styles.coachAvatar}
            accessibilityLabel="AI Coach avatar"
          >
            <Text style={styles.coachAvatarText}>🤖</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>AI Focus Coach</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.headerSubtitle}>Powered by your data</Text>
            </View>
          </View>
          {stats.streak > 0 && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>🔥 {stats.streak}</Text>
            </View>
          )}
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          accessibilityLabel="Chat messages"
        >
          {messages.map(msg => (
            <View
              key={msg.id}
              style={[
                styles.messageBubble,
                msg.sender === 'user' ? styles.userBubble : styles.aiBubble,
              ]}
              accessibilityLabel={`${msg.sender === 'user' ? 'You' : 'Coach'}: ${msg.text}`}
            >
              <Text
                style={[
                  styles.messageText,
                  msg.sender === 'user' && styles.userMessageText,
                ]}
              >
                {msg.text}
              </Text>
              <Text
                style={[
                  styles.messageTime,
                  msg.sender === 'user' && styles.userMessageTime,
                ]}
              >
                {new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          ))}

          {isTyping && (
            <View
              style={[styles.messageBubble, styles.aiBubble]}
              accessibilityLabel="Coach is typing"
            >
              <View style={styles.typingIndicator}>
                <View style={[styles.typingDot, styles.typingDot1]} />
                <View style={[styles.typingDot, styles.typingDot2]} />
                <View style={[styles.typingDot, styles.typingDot3]} />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Quick Actions */}
        {messages.length <= 2 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.quickActionsContainer}
            contentContainerStyle={styles.quickActionsContent}
          >
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={styles.quickActionButton}
                onPress={() => sendMessage(action.label)}
                activeOpacity={0.7}
              >
                <Text style={styles.quickActionIcon}>{action.icon}</Text>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask me anything..."
            placeholderTextColor={COLORS.textTertiary}
            multiline
            maxLength={500}
            onSubmitEditing={() => sendMessage()}
            blurOnSubmit={false}
            accessibilityLabel="Message input"
            accessibilityHint="Type your message to the AI coach"
          />
          <TouchableOpacity
            style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
            onPress={() => sendMessage()}
            disabled={!input.trim()}
            accessibilityLabel="Send message"
            accessibilityRole="button"
            accessibilityState={{ disabled: !input.trim() }}
          >
            <Text style={styles.sendButtonText}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    gap: SPACING.md,
  },
  coachAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${COLORS.tint}30`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachAvatarText: {
    fontSize: 24,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    letterSpacing: 0.2,
  },
  headerBadge: {
    backgroundColor: `${COLORS.warning}15`,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  headerBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.warning,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.tint,
    borderBottomRightRadius: SPACING.xs,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.card,
    borderBottomLeftRadius: SPACING.xs,
  },
  messageText: {
    fontSize: 15,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  messageTime: {
    fontSize: 10,
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
    alignSelf: 'flex-end',
  },
  userMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  typingIndicator: {
    flexDirection: 'row',
    gap: 4,
    paddingVertical: SPACING.sm,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textTertiary,
  },
  typingDot1: {
    opacity: 0.4,
  },
  typingDot2: {
    opacity: 0.7,
  },
  typingDot3: {
    opacity: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    gap: SPACING.sm,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: 16,
    color: COLORS.textPrimary,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.subtle,
  },
  sendButtonText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '600',
  },

  // Quick Actions
  quickActionsContainer: {
    maxHeight: 50,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  quickActionsContent: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    flexDirection: 'row',
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  quickActionIcon: {
    fontSize: 14,
  },
  quickActionLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    letterSpacing: -0.1,
  },
});
