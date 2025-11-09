import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from "../../Information/ThemeContext";
import { auth, db } from "../../Information/firebase";

const PRONOUNS_OPTIONS = [
  "She", "Her", "He", "Him", "They", "Them", "Ze", "Hir", "Xe", "Xem", "Ve", "Vis",
  "Fae", "Faer", "E", "Em", "Ey", "It", "Its", "Per", "Hu", "Hum", "Zer", "Zem"
];

export default function EditPronounsScreen({ navigation }) {
  const [selectedPronouns, setSelectedPronouns] = useState([]);
  const [customPronoun, setCustomPronoun] = useState('');
  const { isDarkMode } = useTheme();

  const user = auth.currentUser;

  const togglePronouns = (pronoun) => {
    if (selectedPronouns.includes(pronoun)) {
      setSelectedPronouns(prev => prev.filter(item => item !== pronoun));
    } else {
      setSelectedPronouns(prev => [...prev, pronoun]);
    }
  };

  const addCustomPronoun = () => {
    const trimmed = customPronoun.trim();
    if (trimmed && !selectedPronouns.includes(trimmed)) {
      setSelectedPronouns(prev => [...prev, trimmed]);
      setCustomPronoun('');
    }
  };

  // Load pronouns from Firestore
  useEffect(() => {
    const loadPronouns = async () => {
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists() && snap.data().pronouns) {
          setSelectedPronouns(snap.data().pronouns);

          // Cache locally
          await AsyncStorage.setItem("cachedPronouns", JSON.stringify(snap.data().pronouns));
        } else {
          // If no Firestore data, use cache
          const cached = await AsyncStorage.getItem("cachedPronouns");
          if (cached) setSelectedPronouns(JSON.parse(cached));
        }
      } catch (e) {
        console.error("Failed to load pronouns", e);
      }
    };

    loadPronouns();
  }, [user]);

  // Save updated pronouns
  const handleSave = async () => {
    if (!user) return;

    if (selectedPronouns.length === 0) {
      Alert.alert("Error", "Please select at least one pronoun.");
      return;
    }

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { pronouns: selectedPronouns });

      // Update cache
      await AsyncStorage.setItem("cachedPronouns", JSON.stringify(selectedPronouns));

      navigation.goBack();
    } catch (e) {
      console.error("Failed to save pronouns", e);
    }
  };

  const allPronouns = Array.from(new Set([...PRONOUNS_OPTIONS, ...selectedPronouns]));

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]}
      edges={['left', 'right', 'bottom']}
    >
      <ScrollView>
        <Text style={{ fontSize: 18, marginBottom: 10, marginTop: 30, color: isDarkMode ? "#fff" : "#1f526b", fontWeight: 'bold' }}>
          Select Your Pronouns
        </Text>
        <Text style={{ fontSize: 12, marginBottom: 30, color: isDarkMode ? "#fff" : "#1f526b", marginLeft: 2 }}>
          Let people know how you would like to be referred to.
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {allPronouns.map((pronoun) => {
            const isSelected = selectedPronouns.includes(pronoun);
            const backgroundColor = isSelected
              ? (isDarkMode ? "#d3753eff" : "#ffd2a8")
              : (isDarkMode ? "#1f526b" : "#d1dee4");
            const borderColor = isSelected
              ? (isDarkMode ? "#f9a865ff" : "#ff8a19")
              : (isDarkMode ? "#658798ff" : "#afccda");
            const textColor = isSelected
              ? (isDarkMode ? "#fff" : "#10294f")
              : (isDarkMode ? "#d1d1d1" : "#10294f");
            return (
              <TouchableOpacity
                key={pronoun}
                onPress={() => togglePronouns(pronoun)}
                style={{
                  backgroundColor,
                  borderColor,
                  borderWidth: 1.2,
                  borderRadius: 20,
                  paddingHorizontal: 15,
                  paddingVertical: 10,
                  margin: 5,
                }}
              >
                <Text style={{ color: textColor, fontWeight: isSelected ? 'bold' : 'normal' }}>
                  {pronoun}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={{ fontSize: 14, marginBottom: 5, color: isDarkMode ? "#fff" : "#1f526b" }}>Add custom pronoun</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              style={{
                flex: 1,
                borderColor: isDarkMode ? "#8fc8e4ff" : "#afccda",
                backgroundColor: isDarkMode ? "#16181a" : "#fff",
                borderWidth: 1.2,
                borderRadius: 20,
                paddingHorizontal: 15,
                paddingVertical: 8,
                marginRight: 10,
              }}
              value={customPronoun}
              onChangeText={setCustomPronoun}
              placeholder="Enter custom pronoun"
              placeholderTextColor={isDarkMode ? "#fff" : "#7a8c99"}
            />
            <TouchableOpacity
              onPress={addCustomPronoun}
              style={{
                backgroundColor: "#1f526b",
                paddingHorizontal: 15,
                paddingVertical: 10,
                borderRadius: 20,
              }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ marginTop: 20 }}>
          <TouchableOpacity
            onPress={handleSave}
            style={{
            backgroundColor: isDarkMode ? "#fff" : "#1f526b",
            paddingVertical: 14,
            paddingHorizontal: 20,
            borderRadius: 10,
            alignItems: "center",
            marginTop: 20,
            }}
            >
          <Text
              style={{
                fontSize: 14,
                fontWeight: "bold",
                color: isDarkMode ? "#1f526b" : "#fff",
              }}
              >
            Save
            </Text>
            </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'stretch',
    paddingHorizontal: 15,
    justifyContent: 'flex-start',
  },
});
