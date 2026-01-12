import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = 'flow_';

export function useStore<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);

  const storageKey = STORAGE_PREFIX + key;

  // Load from storage on mount
  useEffect(() => {
    const load = async () => {
      try {
        const item = await AsyncStorage.getItem(storageKey);
        if (item !== null) {
          setStoredValue(JSON.parse(item));
        }
      } catch (error) {
        console.error('Error loading from storage:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [storageKey]);

  // Save to storage
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setStoredValue(prev => {
      const newValue = value instanceof Function ? value(prev) : value;
      AsyncStorage.setItem(storageKey, JSON.stringify(newValue)).catch(error => {
        console.error('Error saving to storage:', error);
      });
      return newValue;
    });
  }, [storageKey]);

  return [storedValue, setValue, loading];
}

// Helper to clear all app data
export async function clearAllData(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const flowKeys = keys.filter(key => key.startsWith(STORAGE_PREFIX));
    await AsyncStorage.multiRemove(flowKeys);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
}