 import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from "../../Information/ThemeContext";

export default function PoliciesScreen({ navigation, route }) {
  const { isDarkMode } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
    edges={['left', 'right', 'bottom']}>
      <Text style={{ marginTop: 30, marginLeft: 15, color: isDarkMode ? "#fff" : "#1f526b"}}>No bullying or hate speech.</Text>
    </SafeAreaView> 
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
  },
});


 
