/**
 * GardenService — Living garden lifecycle manager (Tamagotchi psychology).
 *
 * Plants grow through stages: seed → sprout → growing → blooming → withering → dead.
 * Health decays daily without focus sessions.
 * Bloomed plants graduate to permanent forest via RealWorldImpactService.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ──────────────────────────────────────────────────────────────────

export type PlantStage = 'seed' | 'sprout' | 'growing' | 'blooming' | 'withering' | 'dead';

export interface GardenPlant {
  id: string;
  name: string;
  emoji: string;
  stage: PlantStage;
  health: number; // 0-100
  plantedAt: number;
  lastWateredAt: number;
  totalWaterMinutes: number; // total focus minutes that watered this plant
  growthProgress: number; // 0-100, determines stage transitions
}

export interface GardenState {
  plants: GardenPlant[];
  totalPlantsGrown: number;
  totalPlantsLost: number;
  gardenLevel: number; // based on total plants bloomed
  lastHealthCheck: string; // date string
}

// ─── Config ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'garden_state';

const PLANT_CATALOG = [
  { name: 'Sunflower', emoji: '🌻' },
  { name: 'Cherry Blossom', emoji: '🌸' },
  { name: 'Rose', emoji: '🌹' },
  { name: 'Tulip', emoji: '🌷' },
  { name: 'Cactus', emoji: '🌵' },
  { name: 'Herb Garden', emoji: '🌿' },
  { name: 'Daisy', emoji: '🌼' },
  { name: 'Lotus', emoji: '🪷' },
  { name: 'Palm', emoji: '🌴' },
  { name: 'Shamrock', emoji: '☘️' },
];

// Health decay rules
const HEALTH_DECAY_INACTIVE = 15; // per day with no session
const HEALTH_DECAY_SHORT = 5;     // per day with <15 min session
const HEALTH_GAIN_GOOD = 20;      // per day with 25+ min session
const HEALTH_GAIN_GREAT = 35;     // per day with 45+ min session

// Growth thresholds
const STAGE_THRESHOLDS: Record<PlantStage, number> = {
  seed: 0,
  sprout: 15,
  growing: 35,
  blooming: 70,
  withering: -1, // health-based, not progress-based
  dead: -1,
};

// ─── Service ────────────────────────────────────────────────────────────────

export class GardenService {
  private static state: GardenState | null = null;

  static async loadState(): Promise<GardenState> {
    if (this.state) return this.state;

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.state = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[Garden] Load failed:', e);
    }

    if (!this.state) {
      this.state = {
        plants: [],
        totalPlantsGrown: 0,
        totalPlantsLost: 0,
        gardenLevel: 1,
        lastHealthCheck: '',
      };
      // Auto-plant first seed
      await this.plantSeed();
    }

    return this.state;
  }

  private static async saveState(): Promise<void> {
    if (this.state) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    }
  }

  /**
   * Plant a new seed in the garden.
   */
  static async plantSeed(): Promise<GardenPlant> {
    await this.loadState();

    const catalog = PLANT_CATALOG[Math.floor(Math.random() * PLANT_CATALOG.length)];
    const plant: GardenPlant = {
      id: `plant_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: catalog.name,
      emoji: catalog.emoji,
      stage: 'seed',
      health: 50,
      plantedAt: Date.now(),
      lastWateredAt: Date.now(),
      totalWaterMinutes: 0,
      growthProgress: 0,
    };

    this.state!.plants.push(plant);
    await this.saveState();
    return plant;
  }

  /**
   * Water the garden after a focus session.
   * Duration in minutes determines health gain and growth.
   */
  static async waterGarden(durationMinutes: number): Promise<{
    plantsUpdated: GardenPlant[];
    plantsLeveledUp: GardenPlant[];
    plantsBloomed: GardenPlant[];
  }> {
    await this.loadState();

    const plantsUpdated: GardenPlant[] = [];
    const plantsLeveledUp: GardenPlant[] = [];
    const plantsBloomed: GardenPlant[] = [];

    for (const plant of this.state!.plants) {
      if (plant.stage === 'dead') continue;

      const oldStage = plant.stage;

      // Add water minutes
      plant.totalWaterMinutes += durationMinutes;
      plant.lastWateredAt = Date.now();

      // Health gain
      if (durationMinutes >= 45) {
        plant.health = Math.min(100, plant.health + HEALTH_GAIN_GREAT);
      } else if (durationMinutes >= 25) {
        plant.health = Math.min(100, plant.health + HEALTH_GAIN_GOOD);
      } else if (durationMinutes >= 15) {
        plant.health = Math.min(100, plant.health + 10);
      } else {
        plant.health = Math.min(100, plant.health + 5);
      }

      // Growth progress
      const growthGain = Math.min(durationMinutes * 0.8, 25); // max 25 per session
      plant.growthProgress = Math.min(100, plant.growthProgress + growthGain);

      // Recover from withering
      if (plant.stage === 'withering' && plant.health >= 20) {
        plant.stage = this.getStageFromProgress(plant.growthProgress);
      }

      // Check stage progression
      if (plant.stage !== 'withering' && plant.stage !== 'dead') {
        const newStage = this.getStageFromProgress(plant.growthProgress);
        if (newStage !== plant.stage) {
          plant.stage = newStage;
          plantsLeveledUp.push(plant);
        }
      }

      // Check for bloom
      if (plant.stage === 'blooming' && oldStage !== 'blooming') {
        plantsBloomed.push(plant);
        this.state!.totalPlantsGrown++;
        this.state!.gardenLevel = Math.floor(this.state!.totalPlantsGrown / 3) + 1;
      }

      plantsUpdated.push(plant);
    }

    // Auto-plant new seed if all plants are bloomed or dead
    const activePlants = this.state!.plants.filter(p => p.stage !== 'blooming' && p.stage !== 'dead');
    if (activePlants.length === 0) {
      await this.plantSeed();
    }

    await this.saveState();
    return { plantsUpdated, plantsLeveledUp, plantsBloomed };
  }

  /**
   * Check garden health — called on app open.
   * Applies daily health decay for missed days.
   */
  static async checkGardenHealth(): Promise<{
    witherPlants: GardenPlant[];
    deadPlants: GardenPlant[];
  }> {
    await this.loadState();

    const today = new Date().toDateString();
    if (this.state!.lastHealthCheck === today) {
      // Already checked today
      const witherPlants = this.state!.plants.filter(p => p.stage === 'withering');
      const deadPlants = this.state!.plants.filter(p => p.stage === 'dead');
      return { witherPlants, deadPlants };
    }

    // Calculate days since last health check
    const lastCheck = this.state!.lastHealthCheck
      ? new Date(this.state!.lastHealthCheck)
      : new Date();
    const daysSinceCheck = Math.max(1, Math.floor((Date.now() - lastCheck.getTime()) / (24 * 60 * 60 * 1000)));

    const witherPlants: GardenPlant[] = [];
    const deadPlants: GardenPlant[] = [];

    for (const plant of this.state!.plants) {
      if (plant.stage === 'dead' || plant.stage === 'blooming') continue;

      // Check if watered today
      const lastWatered = new Date(plant.lastWateredAt).toDateString();
      const isWateredToday = lastWatered === today;

      if (!isWateredToday) {
        // Apply decay for each missed day
        const decay = HEALTH_DECAY_INACTIVE * daysSinceCheck;
        plant.health = Math.max(0, plant.health - decay);
      }

      // Check for withering (health 1-19)
      if (plant.health > 0 && plant.health < 20 && plant.stage !== 'withering') {
        plant.stage = 'withering';
        witherPlants.push(plant);
      }

      // Check for death
      if (plant.health <= 0) {
        plant.stage = 'dead';
        plant.health = 0;
        this.state!.totalPlantsLost++;
        deadPlants.push(plant);
      }
    }

    this.state!.lastHealthCheck = today;
    await this.saveState();

    return { witherPlants, deadPlants };
  }

  /**
   * Get all living plants (not dead).
   */
  static async getLivingPlants(): Promise<GardenPlant[]> {
    await this.loadState();
    return this.state!.plants.filter(p => p.stage !== 'dead');
  }

  /**
   * Get garden summary stats.
   */
  static async getGardenStats(): Promise<{
    totalPlants: number;
    livingPlants: number;
    bloomed: number;
    lost: number;
    gardenLevel: number;
  }> {
    await this.loadState();
    return {
      totalPlants: this.state!.plants.length,
      livingPlants: this.state!.plants.filter(p => p.stage !== 'dead').length,
      bloomed: this.state!.totalPlantsGrown,
      lost: this.state!.totalPlantsLost,
      gardenLevel: this.state!.gardenLevel,
    };
  }

  private static getStageFromProgress(progress: number): PlantStage {
    if (progress >= STAGE_THRESHOLDS.blooming) return 'blooming';
    if (progress >= STAGE_THRESHOLDS.growing) return 'growing';
    if (progress >= STAGE_THRESHOLDS.sprout) return 'sprout';
    return 'seed';
  }
}
