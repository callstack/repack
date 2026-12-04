import type { ErrorBoundaryProps } from 'expo-router';
import { lazy, Suspense } from 'react';
import { Text } from 'react-native';
import Report from '../ui/Report';
import Screen from '../ui/Screen';

const OrdinaryWidget = lazy(() => import('OrdinaryWidget/Widget'));

export function ErrorBoundary({ error }: ErrorBoundaryProps) {
  return (
    <Screen testID="ordinary-widget-screen">
      <Report
        testID="ordinary-widget-error-report"
        name="error"
        value={error.message}
      />
    </Screen>
  );
}

export default function OrdinaryWidgetRoute() {
  return (
    <Screen testID="ordinary-widget-screen">
      <Suspense
        fallback={<Text testID="ordinary-widget-loading">Loading widget…</Text>}
      >
        <OrdinaryWidget />
      </Suspense>
    </Screen>
  );
}
