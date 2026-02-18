// FocusDNA Component Tests
// Tests for focus pattern visualization and analysis

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { FocusDNA, DNAHelix, PatternInsight, FocusGenome } from '../../components/premium/FocusDNA';

// Mock the services
jest.mock('../../services/revenuecat', () => ({
  useSubscription: () => ({
    isPremium: true,
    loading: false,
  }),
}));

jest.mock('../../services/supabase', () => ({
  supabase: {
    getFocusSessions: jest.fn().mockResolvedValue([
      {
        id: '1',
        duration_minutes: 25,
        focus_type: 'deep_work',
        completed: true,
        started_at: '2024-01-15T09:00:00Z',
        ended_at: '2024-01-15T09:25:00Z',
        focus_score: 85,
      },
      {
        id: '2',
        duration_minutes: 50,
        focus_type: 'deep_work',
        completed: true,
        started_at: '2024-01-15T10:00:00Z',
        ended_at: '2024-01-15T10:50:00Z',
        focus_score: 92,
      },
      {
        id: '3',
        duration_minutes: 25,
        focus_type: 'creative',
        completed: true,
        started_at: '2024-01-15T14:00:00Z',
        ended_at: '2024-01-15T14:25:00Z',
        focus_score: 78,
      },
    ]),
    getSessionStats: jest.fn().mockResolvedValue({
      totalMinutes: 1500,
      averageScore: 85,
      bestHour: 10,
      preferredDuration: 25,
    }),
  },
}));

// Mock Animated
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    Animated: {
      ...RN.Animated,
      timing: jest.fn(() => ({
        start: jest.fn((cb) => cb && cb()),
      })),
      spring: jest.fn(() => ({
        start: jest.fn((cb) => cb && cb()),
      })),
      loop: jest.fn(() => ({
        start: jest.fn(),
        stop: jest.fn(),
      })),
      Value: jest.fn(() => ({
        interpolate: jest.fn(() => 0),
        setValue: jest.fn(),
      })),
      createAnimatedComponent: (component: any) => component,
    },
  };
});

describe('FocusDNA', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render main component', async () => {
    const { getByText } = render(<FocusDNA userId="test-user-123" />);

    await waitFor(() => {
      expect(getByText('Your Focus DNA')).toBeTruthy();
    });
  });

  it('should show loading state initially', () => {
    const { getByTestId } = render(<FocusDNA userId="test-user-123" />);

    expect(getByTestId('loading-skeleton')).toBeTruthy();
  });

  it('should display DNA helix visualization', async () => {
    const { getByTestId } = render(<FocusDNA userId="test-user-123" />);

    await waitFor(() => {
      expect(getByTestId('dna-helix')).toBeTruthy();
    });
  });

  it('should show focus traits', async () => {
    const { getByText } = render(<FocusDNA userId="test-user-123" />);

    await waitFor(() => {
      expect(getByText('Morning Focused')).toBeTruthy();
      expect(getByText('Deep Work Preference')).toBeTruthy();
    });
  });

  it('should display focus score', async () => {
    const { getByTestId } = render(<FocusDNA userId="test-user-123" />);

    await waitFor(() => {
      const scoreElement = getByTestId('focus-score');
      expect(scoreElement.props.children).toContain('85');
    });
  });

  it('should show time range selector', async () => {
    const { getByText, getByTestId } = render(<FocusDNA userId="test-user-123" />);

    await waitFor(() => {
      expect(getByText('Week')).toBeTruthy();
      expect(getByText('Month')).toBeTruthy();
      expect(getByText('All Time')).toBeTruthy();
    });

    fireEvent.press(getByText('Month'));
    expect(getByTestId('month-selected')).toBeTruthy();
  });
});

describe('DNAHelix', () => {
  it('should render helix strands', () => {
    const mockData = [
      { hour: 9, score: 85, type: 'deep_work' },
      { hour: 10, score: 92, type: 'deep_work' },
      { hour: 14, score: 78, type: 'creative' },
    ];

    const { getAllByTestId } = render(<DNAHelix data={mockData} />);

    const strands = getAllByTestId('dna-strand');
    expect(strands.length).toBeGreaterThan(0);
  });

  it('should color strands based on focus type', () => {
    const mockData = [
      { hour: 9, score: 85, type: 'deep_work' },
      { hour: 14, score: 78, type: 'creative' },
    ];

    const { getByTestId } = render(<DNAHelix data={mockData} />);

    const deepWorkStrand = getByTestId('strand-deep_work');
    const creativeStrand = getByTestId('strand-creative');

    // Deep work should be blue, creative should be purple
    expect(deepWorkStrand.props.style.backgroundColor).toBe('#4F46E5');
    expect(creativeStrand.props.style.backgroundColor).toBe('#9333EA');
  });

  it('should animate on mount', () => {
    const mockData = [{ hour: 9, score: 85, type: 'deep_work' }];
    const { Animated } = require('react-native');

    render(<DNAHelix data={mockData} />);

    expect(Animated.timing).toHaveBeenCalled();
  });

  it('should handle empty data gracefully', () => {
    const { getByText } = render(<DNAHelix data={[]} />);

    expect(getByText('No focus data yet')).toBeTruthy();
  });
});

describe('PatternInsight', () => {
  it('should display insight title and description', () => {
    const { getByText } = render(
      <PatternInsight
        title="Peak Performance"
        description="You focus best between 9-11 AM"
        icon="clock"
      />
    );

    expect(getByText('Peak Performance')).toBeTruthy();
    expect(getByText('You focus best between 9-11 AM')).toBeTruthy();
  });

  it('should show improvement percentage when positive', () => {
    const { getByText, getByTestId } = render(
      <PatternInsight
        title="Focus Improvement"
        description="Your focus has improved"
        improvement={15}
      />
    );

    expect(getByText('+15%')).toBeTruthy();
    expect(getByTestId('improvement-arrow-up')).toBeTruthy();
  });

  it('should show decline percentage when negative', () => {
    const { getByText, getByTestId } = render(
      <PatternInsight
        title="Focus Change"
        description="Room for improvement"
        improvement={-8}
      />
    );

    expect(getByText('-8%')).toBeTruthy();
    expect(getByTestId('improvement-arrow-down')).toBeTruthy();
  });

  it('should be expandable when has details', () => {
    const { getByText, getByTestId, queryByText } = render(
      <PatternInsight
        title="Detailed Insight"
        description="Brief description"
        details="More detailed explanation of this insight"
        expandable={true}
      />
    );

    // Details should be hidden initially
    expect(queryByText('More detailed explanation')).toBeNull();

    // Expand
    fireEvent.press(getByTestId('expand-button'));
    expect(getByText('More detailed explanation of this insight')).toBeTruthy();
  });
});

describe('FocusGenome', () => {
  const mockGenome = {
    focusType: 'Deep Worker',
    peakHours: [9, 10, 11],
    preferredDuration: 50,
    recoveryNeeded: 10,
    distractionResistance: 85,
    consistencyScore: 78,
    traits: [
      { name: 'Morning Person', strength: 90 },
      { name: 'Long Sessions', strength: 75 },
      { name: 'Low Context Switching', strength: 88 },
    ],
  };

  it('should display focus type', () => {
    const { getByText } = render(<FocusGenome genome={mockGenome} />);

    expect(getByText('Deep Worker')).toBeTruthy();
  });

  it('should show peak hours', () => {
    const { getByText } = render(<FocusGenome genome={mockGenome} />);

    expect(getByText('Peak Hours: 9 AM - 11 AM')).toBeTruthy();
  });

  it('should display traits with strength bars', () => {
    const { getAllByTestId } = render(<FocusGenome genome={mockGenome} />);

    const traitBars = getAllByTestId('trait-bar');
    expect(traitBars.length).toBe(3);
  });

  it('should show distraction resistance score', () => {
    const { getByText } = render(<FocusGenome genome={mockGenome} />);

    expect(getByText('Distraction Resistance')).toBeTruthy();
    expect(getByText('85%')).toBeTruthy();
  });

  it('should show consistency score', () => {
    const { getByText } = render(<FocusGenome genome={mockGenome} />);

    expect(getByText('Consistency')).toBeTruthy();
    expect(getByText('78%')).toBeTruthy();
  });

  it('should recommend optimal session duration', () => {
    const { getByText } = render(<FocusGenome genome={mockGenome} />);

    expect(getByText('Optimal Session: 50 min')).toBeTruthy();
  });

  it('should suggest recovery time', () => {
    const { getByText } = render(<FocusGenome genome={mockGenome} />);

    expect(getByText('Recovery: 10 min breaks')).toBeTruthy();
  });

  it('should handle tap to show details', () => {
    const onShowDetails = jest.fn();
    const { getByTestId } = render(
      <FocusGenome genome={mockGenome} onShowDetails={onShowDetails} />
    );

    fireEvent.press(getByTestId('genome-card'));

    expect(onShowDetails).toHaveBeenCalledWith(mockGenome);
  });
});
