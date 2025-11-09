 import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from "../../Information/ThemeContext";

export default function HelpScreen({ navigation, route }) {
  const { isDarkMode } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
    edges={['left', 'right', 'bottom']}>
      <Text style={{ marginTop: 30, marginLeft: 15, color: isDarkMode ? "#fff" : "#1f526b"}}>If you need any help or assistance with anything on the app, please contact us here and we will get back to you as soon as possible.</Text>
     <Text
        style={{fontSize: 16, color: "blue", textAlign: "center"}}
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
    backgroundColor: '#fff',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
  },
});


 
