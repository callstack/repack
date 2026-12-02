import { useSymbolicationProbe } from '../components/SymbolicationProbe';
import ActionButton from '../ui/ActionButton';
import Report from '../ui/Report';
import Screen from '../ui/Screen';

export default function SymbolicationRoute() {
  const { result, probe } = useSymbolicationProbe();

  return (
    <Screen testID="symbolication-screen">
      <ActionButton
        testID="symbolication-probe-button"
        label="Symbolicate a stack trace"
        onPress={probe}
      />
      {result && (
        <Report
          testID="symbolication-frame-report"
          name={result.name}
          value={result.value}
        />
      )}
    </Screen>
  );
}
