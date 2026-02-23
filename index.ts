import { registerRootComponent } from 'expo';
import { Platform } from 'react-native';

// Global error handler: surface runtime errors that would otherwise cause blank screens
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.onerror = (message, source, lineno, colno, error) => {
    const root = document.getElementById('root');
    if (root && !root.hasChildNodes()) {
      root.innerHTML = `<div style="padding:32px;font-family:system-ui,sans-serif">
        <h2 style="color:#EF4444">Runtime Error</h2>
        <pre style="background:#FEE2E2;padding:16px;border-radius:8px;overflow:auto;font-size:13px">${
          error?.stack || message
        }</pre></div>`;
    }
  };
  window.onunhandledrejection = (event) => {
    console.error('Unhandled rejection:', event.reason);
  };
}

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
