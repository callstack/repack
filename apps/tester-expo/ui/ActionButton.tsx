import { StyleSheet, Text, TouchableOpacity } from 'react-native';

type ActionButtonProps = {
  testID: string;
  label: string;
  onPress: () => void;
};

const ActionButton = ({ testID, label, onPress }: ActionButtonProps) => (
  <TouchableOpacity testID={testID} style={styles.button} onPress={onPress}>
    <Text style={styles.text}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    alignSelf: 'stretch',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(56, 30, 114, 1)',
  },
  text: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default ActionButton;
