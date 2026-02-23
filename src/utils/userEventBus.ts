/**
 * UserEventBus — Lightweight pub/sub for user-lifecycle events.
 *
 * Lets the registration flow notify the admin dashboard (and any other
 * listener) without tight coupling between screens.
 */

type UserEvent =
  | 'user:registered'
  | 'user:loggedIn'
  | 'user:loggedOut'
  | 'user:roleChanged'
  | 'user:statusChanged'
  | 'user:synced'
  | 'user:passwordChanged';

type Listener = () => void;

const listeners = new Map<UserEvent, Set<Listener>>();

export const UserEventBus = {
  on(event: UserEvent, fn: Listener): () => void {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event)!.add(fn);
    return () => { listeners.get(event)?.delete(fn); };
  },

  emit(event: UserEvent): void {
    listeners.get(event)?.forEach((fn) => {
      try { fn(); } catch (e) { console.warn('[UserEventBus]', event, e); }
    });
  },
};
