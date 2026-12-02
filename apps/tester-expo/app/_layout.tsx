import { Stack } from 'expo-router';
import { startDevTools, useDevTools } from '../components/rozenite';
import { FEATURES } from '../FEATURES';

// expo-router/entry is the app entry, so the root layout module is the
// earliest app code; start recording before the first render.
startDevTools();

export default function RootLayout() {
  useDevTools();

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Home' }} />
      {FEATURES.map((feature) => (
        <Stack.Screen
          key={feature.key}
          name={String(feature.href).slice(1)}
          options={{ title: feature.name }}
        />
      ))}
    </Stack>
  );
}
