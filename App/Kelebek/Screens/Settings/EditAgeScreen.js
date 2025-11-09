import { Linking, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from "../../Information/ThemeContext";

export default function EditAgeScreen({ route }) {
  const { isDarkMode } = useTheme();
  const age = route.params?.age ?? 'Not set'; // fallback if undefined

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
      edges={['left', 'right', 'bottom']}
    >
      <Text style={{ fontSize: 24, fontWeight: 'bold', margin: 15, color: isDarkMode ? "#fff" : "#1f526b" }}>
        Your age is set to {age}
      </Text>

      <Text style={{ marginTop: 30, marginLeft: 15, marginRight: 15, color: isDarkMode ? "#fff" : "#1f526b", fontSize: 16 }}>
        For security reasons, your age cannot be edited directly. 
        Should you need to change this for any reason, please contact support below.
      </Text>

      <Text
        style={{ fontSize: 16, color: "blue", textAlign: "center", marginTop: 20 }}
        onPress={() => Linking.openURL("mailto:support@kelebekapp.com")}
      >
        support@kelebekapp.com
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'stretch',
    justifyContent: 'flex-start',
  },
});
