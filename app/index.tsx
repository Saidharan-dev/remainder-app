// This file is replaced by the tab navigation in _layout.tsx
// The home tab is now located at app/home/index.tsx

import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/home" />;
}