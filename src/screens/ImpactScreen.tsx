/**
 * ImpactScreen - Real-World Environmental Impact
 *
 * Premium iOS design showing user's contribution to tree planting,
 * CO2 offset, and community environmental impact goals.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ImpactDashboard } from '../components/ImpactDashboard';
import {
  RealWorldImpactService,
  PARTNER_ORGANIZATIONS,
} from '../services/realWorldImpactService';
import {
  COLORS,
  SPACING,
  RADIUS,
  BRAND,
  LAYOUT,
  FONT_SIZES,
} from '../constants/theme';

export function ImpactScreen() {
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [treeCount, setTreeCount] = useState('1');
  const [selectedPartner, setSelectedPartner] = useState('one_tree_planted');
  const [coins, setCoins] = useState(0);
  const [donating, setDonating] = useState(false);

  const loadCoins = useCallback(async () => {
    const balance = await RealWorldImpactService.getCoins();
    setCoins(balance);
  }, []);

  React.useEffect(() => {
    loadCoins();
  }, [loadCoins]);

  const handleDonate = async () => {
    const count = parseInt(treeCount, 10);
    if (isNaN(count) || count < 1) {
      Alert.alert('Invalid Amount', 'Please enter a valid number of trees.');
      return;
    }

    const partner = PARTNER_ORGANIZATIONS.find((p) => p.id === selectedPartner);
    if (!partner) return;

    const cost = partner.costPerTree * count;
    if (cost > coins) {
      Alert.alert(
        'Not Enough Coins',
        `You need ${cost} coins to plant ${count} trees. You have ${coins} coins.\n\nComplete more focus sessions to earn coins!`
      );
      return;
    }

    setDonating(true);
    try {
      const donation = await RealWorldImpactService.donateRealTrees(selectedPartner, count);
      if (donation) {
        Alert.alert(
          'Trees Planted!',
          `You've planted ${count} real tree${count > 1 ? 's' : ''} with ${partner.name}!\n\nYour donation will offset ${donation.carbonOffset.toFixed(1)}kg of CO2 per year.`,
          [{ text: 'Amazing!', style: 'default' }]
        );
        setShowDonateModal(false);
        loadCoins();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to process donation. Please try again.');
    } finally {
      setDonating(false);
    }
  };

  const partner = PARTNER_ORGANIZATIONS.find((p) => p.id === selectedPartner);
  const treeCost = partner ? partner.costPerTree * parseInt(treeCount || '0', 10) : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Your Impact</Text>
          <Text style={styles.headerSubtitle}>Making the world greener</Text>
        </View>
        <TouchableOpacity style={styles.infoButton}>
          <Ionicons name="information-circle-outline" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Main Dashboard */}
      <ImpactDashboard
        onDonate={() => setShowDonateModal(true)}
        onShare={() => {}}
      />

      {/* Donate Modal */}
      <Modal
        visible={showDonateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDonateModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowDonateModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Plant Real Trees</Text>
            <TouchableOpacity onPress={handleDonate} disabled={donating}>
              <Text style={[styles.modalDone, donating && styles.modalDoneDisabled]}>
                {donating ? 'Planting...' : 'Plant'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            {/* Partner Selection */}
            <Text style={styles.modalSectionTitle}>Choose Partner</Text>
            <View style={styles.partnerList}>
              {PARTNER_ORGANIZATIONS.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={[
                    styles.partnerOption,
                    selectedPartner === p.id && styles.partnerOptionSelected,
                  ]}
                  onPress={() => setSelectedPartner(p.id)}
                >
                  <Text style={styles.partnerEmoji}>{p.logo}</Text>
                  <View style={styles.partnerInfo}>
                    <Text style={styles.partnerName}>{p.name}</Text>
                    <Text style={styles.partnerCost}>{p.costPerTree} coins/tree</Text>
                  </View>
                  {selectedPartner === p.id && (
                    <Ionicons name="checkmark-circle" size={24} color={BRAND.green} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Tree Count */}
            <Text style={styles.modalSectionTitle}>How Many Trees?</Text>
            <View style={styles.treeCountSection}>
              <View style={styles.quickAmounts}>
                {[1, 5, 10, 25].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[
                      styles.quickAmount,
                      treeCount === num.toString() && styles.quickAmountSelected,
                    ]}
                    onPress={() => setTreeCount(num.toString())}
                  >
                    <Text
                      style={[
                        styles.quickAmountText,
                        treeCount === num.toString() && styles.quickAmountTextSelected,
                      ]}
                    >
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.customAmount}>
                <TextInput
                  style={styles.customInput}
                  value={treeCount}
                  onChangeText={setTreeCount}
                  keyboardType="number-pad"
                  placeholder="Custom"
                  placeholderTextColor={COLORS.textTertiary}
                />
                <Text style={styles.treesLabel}>trees</Text>
              </View>
            </View>

            {/* Summary */}
            <View style={styles.summary}>
              <LinearGradient
                colors={[BRAND.green + '20', BRAND.green + '10']}
                style={styles.summaryGradient}
              >
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Trees to plant</Text>
                  <Text style={styles.summaryValue}>{treeCount || 0}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Cost</Text>
                  <Text style={styles.summaryValue}>{treeCost} coins</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Your balance</Text>
                  <Text
                    style={[
                      styles.summaryValue,
                      treeCost > coins && styles.insufficientBalance,
                    ]}
                  >
                    {coins} coins
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>CO2 offset/year</Text>
                  <Text style={styles.summaryValue}>
                    ~{((parseInt(treeCount || '0', 10) * (partner?.carbonPerTree || 0))).toFixed(1)}kg
                  </Text>
                </View>
              </LinearGradient>
            </View>

            {/* Impact Info */}
            <View style={styles.impactInfo}>
              <Ionicons name="leaf" size={20} color={BRAND.green} />
              <Text style={styles.impactInfoText}>
                Your donation goes directly to {partner?.name}. Each tree will help absorb CO2,
                support local ecosystems, and create jobs in {partner?.regions[0]}.
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.title,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  infoButton: {
    padding: SPACING.xs,
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalCancel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalDone: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: BRAND.green,
  },
  modalDoneDisabled: {
    opacity: 0.5,
  },
  modalContent: {
    flex: 1,
    padding: SPACING.lg,
  },
  modalSectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
  },

  // Partner Selection
  partnerList: {
    gap: SPACING.sm,
  },
  partnerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  partnerOptionSelected: {
    borderColor: BRAND.green,
    backgroundColor: BRAND.green + '10',
  },
  partnerEmoji: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  partnerCost: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Tree Count
  treeCountSection: {
    gap: SPACING.md,
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  quickAmount: {
    flex: 1,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  quickAmountSelected: {
    borderColor: BRAND.green,
    backgroundColor: BRAND.green + '10',
  },
  quickAmountText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  quickAmountTextSelected: {
    color: BRAND.green,
  },
  customAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
  },
  customInput: {
    flex: 1,
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.text,
    paddingVertical: SPACING.md,
  },
  treesLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },

  // Summary
  summary: {
    marginTop: SPACING.lg,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  summaryGradient: {
    padding: SPACING.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
  },
  summaryLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: BRAND.green + '30',
    marginVertical: SPACING.sm,
  },
  insufficientBalance: {
    color: '#FF3B30',
  },

  // Impact Info
  impactInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.md,
    backgroundColor: BRAND.green + '10',
    borderRadius: RADIUS.md,
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  impactInfoText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});

export default ImpactScreen;
