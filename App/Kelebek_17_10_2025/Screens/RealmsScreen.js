import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from "../Information/ThemeContext";

export default function RealmsScreen() {
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();


  return (
    <View style={styles.container}>
      <View style={{
        width: '100%',
        height: 50 + insets.top, 
        paddingTop: insets.top,
        backgroundColor: isDarkMode ? "#929191ff" : "#b7b7b7",
        shadowColor: "transparent", // Remove bottom border on iOS
        elevation: 0, // Remove bottom border on Android
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row'
      }}>
        <Text style={{ fontWeight: 'bold', fontSize: 20, color: '#10294f' }}>Realms</Text>
      </View>

  
      <SafeAreaView
        style={[styles.content, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
        edges={['bottom', 'left', 'right']} 
      >
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#b7b7b7', 
  },
  content: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
