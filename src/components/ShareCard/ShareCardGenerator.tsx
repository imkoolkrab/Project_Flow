/**
 * Share Card Generator - Create beautiful shareable images
 *
 * Features:
 * - Multiple card templates
 * - Platform-specific sizing
 * - Caption generation
 * - Direct share to social media
 */

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../../constants/theme';
import {
  ShareService,
  type ShareCardData,
  type ShareCardType,
  type SharePlatform,
  SHARE_TEMPLATES,
} from '../../services/shareService';

const { width } = Dimensions.get('window');
const CARD_PREVIEW_WIDTH = width - SPACING.lg * 2;

interface ShareCardGeneratorProps {
  cardData: ShareCardData;
  onClose: () => void;
  onShare?: () => void;
}

const PLATFORMS: { id: SharePlatform; name: string; icon: string; color: string }[] = [
  { id: 'instagram_story', name: 'Story', icon: 'logo-instagram', color: '#E1306C' },
  { id: 'instagram_post', name: 'Post', icon: 'logo-instagram', color: '#E1306C' },
  { id: 'tiktok', name: 'TikTok', icon: 'logo-tiktok', color: '#000000' },
  { id: 'twitter', name: 'Twitter', icon: 'logo-twitter', color: '#1DA1F2' },
];

export function ShareCardGenerator({
  cardData,
  onClose,
  onShare,
}: ShareCardGeneratorProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<SharePlatform>(cardData.platform);
  const [isSharing, setIsSharing] = useState(false);

  const cardRef = useRef<View>(null);

  const renderData = ShareService.generateRenderData({
    ...cardData,
    platform: selectedPlatform,
  });

  const caption = ShareService.generateCaption(cardData.type, cardData);
  const hashtags = ShareService.getHashtags(cardData.type);

  const handleShare = async () => {
    setIsSharing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // Track the share
      await ShareService.trackShare({ ...cardData, platform: selectedPlatform });

      // In production, this would capture the card as an image
      // For now, share text with caption
      await Share.share({
        message: `${caption}\n\n${hashtags.join(' ')}\n\nDownload Flow: https://flowapp.com`,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onShare?.();
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSharing(false);
    }
  };

  const getAspectRatio = () => {
    const { dimensions } = renderData;
    return dimensions.height / dimensions.width;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Share Your Achievement</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Card Preview */}
        <View
          ref={cardRef}
          style={[
            styles.cardPreview,
            { height: CARD_PREVIEW_WIDTH * getAspectRatio() },
          ]}
        >
          <LinearGradient
            colors={renderData.template.gradient}
            style={styles.cardGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Flow Logo */}
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>🌊 Flow</Text>
            </View>

            {/* Main Content */}
            <View style={styles.cardContent}>
              <Text style={styles.cardIcon}>{renderData.template.icon}</Text>
              <Text style={styles.cardHeadline}>{renderData.headline}</Text>
              {renderData.subheadline && (
                <Text style={styles.cardSubheadline}>{renderData.subheadline}</Text>
              )}
              {renderData.stat && (
                <View style={styles.statContainer}>
                  <Text style={styles.cardStat}>{renderData.stat}</Text>
                </View>
              )}
            </View>

            {/* Footer */}
            <View style={styles.cardFooter}>
              <Text style={styles.cardCta}>{renderData.cta}</Text>
              <Text style={styles.cardDate}>{cardData.date}</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Platform Selector */}
        <View style={styles.platformSection}>
          <Text style={styles.sectionTitle}>Choose Platform</Text>
          <View style={styles.platformGrid}>
            {PLATFORMS.map((platform) => (
              <TouchableOpacity
                key={platform.id}
                style={[
                  styles.platformButton,
                  selectedPlatform === platform.id && styles.platformButtonSelected,
                ]}
                onPress={() => setSelectedPlatform(platform.id)}
              >
                <View
                  style={[
                    styles.platformIcon,
                    { backgroundColor: platform.color + '20' },
                  ]}
                >
                  <Ionicons
                    name={platform.icon as any}
                    size={24}
                    color={platform.color}
                  />
                </View>
                <Text
                  style={[
                    styles.platformName,
                    selectedPlatform === platform.id && styles.platformNameSelected,
                  ]}
                >
                  {platform.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Caption Preview */}
        <View style={styles.captionSection}>
          <Text style={styles.sectionTitle}>Caption</Text>
          <View style={styles.captionBox}>
            <Text style={styles.captionText}>{caption}</Text>
            <Text style={styles.hashtagsText}>{hashtags.join(' ')}</Text>
          </View>
          <TouchableOpacity style={styles.copyButton}>
            <Ionicons name="copy-outline" size={18} color={COLORS.tint} />
            <Text style={styles.copyText}>Copy Caption</Text>
          </TouchableOpacity>
        </View>

        {/* Share Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Pro Tips</Text>
          <View style={styles.tipCard}>
            <Ionicons name="time-outline" size={20} color="#FFD60A" />
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Best Time to Share</Text>
              <Text style={styles.tipText}>
                {ShareService.getOptimalShareTime(selectedPlatform).hour}:00 on{' '}
                {ShareService.getOptimalShareTime(selectedPlatform).day}
              </Text>
            </View>
          </View>
          <View style={styles.tipCard}>
            <Ionicons name="trending-up-outline" size={20} color="#34C759" />
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Engagement Boost</Text>
              <Text style={styles.tipText}>
                Add your personal story to increase engagement by 40%
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Share Button */}
      <View style={styles.shareSection}>
        <BlurView intensity={30} tint="dark" style={styles.shareBlur}>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            disabled={isSharing}
          >
            <LinearGradient
              colors={['#14A38B', '#AF52DE']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.shareGradient}
            >
              <Ionicons name="share-outline" size={24} color="#FFFFFF" />
              <Text style={styles.shareButtonText}>
                {isSharing ? 'Sharing...' : 'Share Now'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: 60,
    paddingBottom: SPACING.md,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerRight: {
    width: 44,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 150,
  },
  cardPreview: {
    width: CARD_PREVIEW_WIDTH,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
    ...SHADOWS.large,
  },
  cardGradient: {
    flex: 1,
    padding: SPACING.xl,
    justifyContent: 'space-between',
  },
  logoContainer: {
    alignSelf: 'flex-start',
  },
  logoText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
  },
  cardContent: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  cardIcon: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  cardHeadline: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  cardSubheadline: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  statContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  cardStat: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  cardFooter: {
    alignItems: 'center',
  },
  cardCta: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: SPACING.xs,
  },
  cardDate: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  platformSection: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: SPACING.md,
  },
  platformGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  platformButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 4,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  platformButtonSelected: {
    borderColor: '#14A38B',
    backgroundColor: 'rgba(20,163,139,0.15)',
  },
  platformIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  platformName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  platformNameSelected: {
    color: '#FFFFFF',
  },
  captionSection: {
    marginBottom: SPACING.xl,
  },
  captionBox: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  captionText: {
    fontSize: FONT_SIZES.md,
    color: '#FFFFFF',
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  hashtagsText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.tint,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: SPACING.xs,
  },
  copyText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.tint,
    marginLeft: 4,
  },
  tipsSection: {
    marginBottom: SPACING.xl,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  tipContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  tipTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  tipText: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  shareSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  shareBlur: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: 40,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  shareButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  shareGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: SPACING.sm,
  },
  shareButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default ShareCardGenerator;
