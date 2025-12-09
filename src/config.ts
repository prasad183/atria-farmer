import { NativeModules, Platform } from 'react-native';

const DEV_SERVER_PORT = 5000;

function resolveDevHostname() {
  const scriptURL = NativeModules?.SourceCode?.scriptURL;

  if (scriptURL) {
    try {
      const { hostname } = new URL(scriptURL);

      if (
        Platform.OS === 'android' &&
        (hostname === 'localhost' || hostname === '127.0.0.1')
      ) {
        return '10.0.2.2';
      }

      return hostname;
    } catch {
      // fall through to defaults
    }
  }

  if (Platform.OS === 'android') {
    return '10.0.2.2';
  }

  return 'localhost';
}

const DEV_BASE_URL = (() => {
  const hostname = resolveDevHostname();
  // Use http://192.168.1.6:5000 when testing on a physical phone connected to the same network.
  return `http://${hostname}:${DEV_SERVER_PORT}`;
})();

const PROD_BASE_URL = 'https://your-prod-api.com';

export const API_BASE =
  (typeof __DEV__ !== 'undefined' && __DEV__) ? DEV_BASE_URL : PROD_BASE_URL;

