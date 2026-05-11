import { enableScreens } from 'react-native-screens';

// Mitigation for Fabric + react-native-screens crashes like:
// "View already has a parent" / SurfaceMountingManager addViewAt
enableScreens(false);

import 'expo-router/entry';
