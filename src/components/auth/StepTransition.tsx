/**
 * StepTransition — Animated slide container for step-to-step transitions
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';

interface StepTransitionProps {
  children: React.ReactNode;
  stepKey: number;
  direction: 'forward' | 'backward';
}

const SLIDE_DISTANCE = 40;

export function StepTransition({ children, stepKey, direction }: StepTransitionProps) {
  const opacity = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const [displayedChildren, setDisplayedChildren] = useState(children);
  const isFirstRender = useRef(true);
  const isExiting = useRef(false);

  // Always keep children in sync — except during exit animation phase
  useEffect(() => {
    if (!isExiting.current) {
      setDisplayedChildren(children);
    }
  }, [children]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const exitTo = direction === 'forward' ? -SLIDE_DISTANCE : SLIDE_DISTANCE;
    const enterFrom = direction === 'forward' ? SLIDE_DISTANCE : -SLIDE_DISTANCE;

    isExiting.current = true;

    // Exit animation (keeps old children visible while sliding out)
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: exitTo, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      // Swap to new children and slide in
      isExiting.current = false;
      setDisplayedChildren(children);
      translateX.setValue(enterFrom);

      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();
    });
  }, [stepKey]);

  return (
    <Animated.View style={[styles.container, { opacity, transform: [{ translateX }] }]}>
      {displayedChildren}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
