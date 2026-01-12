import { ClockStyle } from '../components/AnalogClock';
import { BRAND } from './theme';

/**
 * Premium Clock Collection
 *
 * Curated selection of 5 iconic, memorable timepieces + animated hourglass
 * Each represents a distinct aesthetic philosophy with iOS-level elegance
 */

// Clock style interface extended for premium features
export interface PremiumClockStyle extends ClockStyle {
  premium?: boolean;
  animation?: 'smooth' | 'tick' | 'sweep';
  glowEffect?: boolean;
}

// The 5 Premium Clock Styles + Hourglass
export const CLOCK_STYLES: PremiumClockStyle[] = [
  // 1. Swiss Railway - The Iconic Classic
  {
    id: 'swiss-railway',
    name: 'Swiss Railway',
    category: 'classic',
    face: '#FFFFFF',
    hourHand: '#1A1A1A',
    minuteHand: '#1A1A1A',
    secondHand: '#DD0000', // Iconic Swiss red
    center: '#1A1A1A',
    markers: '#1A1A1A',
    accent: '#E8E8E8',
    description: 'Precision meets simplicity',
    premium: true,
    animation: 'tick',
  },

  // 2. Midnight Luxe - Sophisticated Dark
  {
    id: 'midnight-luxe',
    name: 'Midnight Luxe',
    category: 'luxury',
    face: '#0D0D0D',
    hourHand: '#E5C687', // Champagne gold
    minuteHand: '#E5C687',
    secondHand: '#FFFFFF',
    center: '#E5C687',
    markers: '#E5C687',
    accent: '#1A1A1A',
    description: 'Dark elegance, golden touch',
    premium: true,
    animation: 'sweep',
    glowEffect: true,
  },

  // 3. Ocean Flow - Our Brand Clock
  {
    id: 'ocean-flow',
    name: 'Ocean Flow',
    category: 'modern',
    face: '#FFFFFF',
    hourHand: BRAND.blue,
    minuteHand: BRAND.blue,
    secondHand: BRAND.pink,
    center: BRAND.blue,
    markers: BRAND.blueDark,
    accent: BRAND.blueSubtle,
    description: 'Flow\'s signature style',
    premium: true,
    animation: 'smooth',
  },

  // 4. Rose Petal - Soft Elegance
  {
    id: 'rose-petal',
    name: 'Rose Petal',
    category: 'luxury',
    face: '#FFF9F9',
    hourHand: '#C4A484', // Warm rose gold
    minuteHand: '#C4A484',
    secondHand: '#E8B4B8', // Soft rose
    center: '#C4A484',
    markers: '#D4B5A0',
    accent: '#F5E6E0',
    description: 'Warm, feminine elegance',
    premium: true,
    animation: 'smooth',
  },

  // 5. Zen Garden - Meditative Minimal
  {
    id: 'zen-garden',
    name: 'Zen Garden',
    category: 'nature',
    face: '#F7F5F0', // Warm white like paper
    hourHand: '#3D3D3D',
    minuteHand: '#3D3D3D',
    secondHand: '#8B9A7D', // Sage green
    center: '#3D3D3D',
    markers: '#C8C4BC', // Stone gray
    accent: '#E8E4DC',
    description: 'Focus through simplicity',
    premium: true,
    animation: 'smooth',
  },

  // 6. Hourglass - Special Animated Timer
  {
    id: 'hourglass',
    name: 'Hourglass',
    category: 'special',
    face: 'transparent',
    hourHand: '#E5C687',
    minuteHand: '#E5C687',
    secondHand: BRAND.pink,
    center: '#2A2A2A',
    markers: '#E5C687',
    accent: '#1A1A1A',
    description: 'Watch time flow',
    premium: true,
    animation: 'smooth',
  },

  // 7. Digital Minimal - Clean Digital Display
  {
    id: 'digital-minimal',
    name: 'Digital Minimal',
    category: 'digital',
    face: '#FFFFFF',
    hourHand: '#1A1A1A',
    minuteHand: '#1A1A1A',
    secondHand: BRAND.blue,
    center: '#1A1A1A',
    markers: '#E0E0E0',
    accent: '#F5F5F5',
    description: 'Clean, modern digital',
    premium: true,
    animation: 'tick',
  },

  // 8. Digital Dark - Elegant Dark Digital
  {
    id: 'digital-dark',
    name: 'Digital Dark',
    category: 'digital',
    face: '#0D0D0D',
    hourHand: '#FFFFFF',
    minuteHand: '#FFFFFF',
    secondHand: '#E5C687',
    center: '#FFFFFF',
    markers: '#333333',
    accent: '#1A1A1A',
    description: 'Sophisticated dark digital',
    premium: true,
    animation: 'tick',
    glowEffect: true,
  },

  // 9. Digital Neon - Vibrant Digital
  {
    id: 'digital-neon',
    name: 'Digital Neon',
    category: 'digital',
    face: '#0A0A0A',
    hourHand: '#00D4FF',
    minuteHand: '#00D4FF',
    secondHand: '#FF00D4',
    center: '#00D4FF',
    markers: '#1A1A1A',
    accent: '#0F0F0F',
    description: 'Vibrant neon glow',
    premium: true,
    animation: 'tick',
    glowEffect: true,
  },
];

// Featured clocks for quick selection (all premium styles)
export const FEATURED_CLOCKS = CLOCK_STYLES;

// Clock categories extracted from styles
export const CLOCK_CATEGORIES = [...new Set(CLOCK_STYLES.map(c => c.category))];

// Default clock style
export const DEFAULT_CLOCK_STYLE = CLOCK_STYLES.find(c => c.id === 'swiss-railway') || CLOCK_STYLES[0];

// Helper function to get clock by ID
export function getClockById(id: string): PremiumClockStyle {
  return CLOCK_STYLES.find(c => c.id === id) || DEFAULT_CLOCK_STYLE;
}

// Check if the selected clock is the hourglass
export function isHourglass(id: string): boolean {
  return id === 'hourglass';
}

// Check if the selected clock is a digital clock
export function isDigitalClock(id: string): boolean {
  return id.startsWith('digital-');
}
