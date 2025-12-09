import { Platform } from 'react-native';

// For Android emulator, use: 'http://10.0.2.2:5000'
// For physical Android device on same WiFi, use your PC's IP (check with: ipconfig)
// For iOS simulator, use: 'http://localhost:5000'
// For physical iOS device, use your PC's IP

const LOCAL_BASE_URL =
  Platform.select({
    ios: 'http://192.168.1.8:5000', // Change to 'http://localhost:5000' for iOS simulator
    android: 'http://192.168.1.8:5000', // Change to 'http://10.0.2.2:5000' for Android emulator
    default: 'http://192.168.1.8:5000',
  }) ?? 'http://192.168.1.8:5000';

export const API_BASE_URL = `${LOCAL_BASE_URL}/api`;

