import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = 'flow_';

// Simple pub/sub so all useStore hooks with the same key stay in sync
type Listener = (value: any) => void;
const listeners = new Map<string, Set<Listener>>();

function subscribe(key: string, listener: Listener) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key)!.add(listener);
  return () => { listeners.get(key)?.delete(listener); };
}

function notify(key: string, value: any, sender: Listener) {
  listeners.get(key)?.forEach((listener) => {
    if (listener !== sender) listener(value);
  });
}

export function useStore<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);

  const storageKey = STORAGE_PREFIX + key;

  // Stable listener ref for this hook instance
  const listenerRef = useRef<Listener>((val: T) => setStoredValue(val));

  // Subscribe to cross-component updates
  useEffect(() => {
    return subscribe(storageKey, listenerRef.current);
  }, [storageKey]);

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

  // Save to storage and notify other hooks with same key
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setStoredValue(prev => {
      const newValue = value instanceof Function ? value(prev) : value;
      AsyncStorage.setItem(storageKey, JSON.stringify(newValue)).catch(error => {
        console.error('Error saving to storage:', error);
      });
      notify(storageKey, newValue, listenerRef.current);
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
