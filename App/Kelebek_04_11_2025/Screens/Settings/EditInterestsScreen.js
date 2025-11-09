import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from "../../Information/ThemeContext";
import { auth, db } from "../../Information/firebase";

const INTEREST_OPTIONS = [
  'Gaming', 'Fashion and Design', 'Pop culture and Celebrities', 'Art',
  'Study Tips', 'Career Ideas', 'General Chat', 'Sports', 'Books',
  'Movies and TV Shows', 'Acting and Theatre',
  'Creative Writing', 'Cooking and Recipes', 'Coding and Tech Projects',
  'Anime and Manga', 'Lego and Model Building', 'Music',
  'Pet Pictures and Animals', 'Current Events and News', 'Debate',
  'Volunteering', 'Travel Dreams', 'Hobbies', 'Food', 'Fitness', 
  'Science', 'Memes', 'Photography', 'History', 'Outdoors and Nature', 'Cars and Motorcycles', 
  'Dance', 'Environment and Sustainability', 'Gardening', 'DIY and Crafts', 
  'Collecting', 'Puzzles and Brain Teasers', 'Board Games and Card Games', 'Magic and Illusions', 
  'Astrology and Astronomy', 'Martial Arts', 'Yoga and Meditation','Robotics'
];

export default function EditInterestsScreen({ navigation }) {
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [customInterest, setCustomInterest] = useState('');
  const { isDarkMode } = useTheme();

  const user = auth.currentUser;

  const toggleInterest = (interest) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(prev => prev.filter(item => item !== interest));
    } else {
      setSelectedInterests(prev => [...prev, interest]);
    }
  };

  const addCustomInterest = () => {
    const trimmed = customInterest.trim();
    if (trimmed && !selectedInterests.includes(trimmed)) {
      setSelectedInterests(prev => [...prev, trimmed]);
      setCustomInterest('');
    }
  };

  // Load interests from Firestore
  useEffect(() => {
    const loadInterests = async () => {
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists() && snap.data().interests) {
          setSelectedInterests(snap.data().interests);

          // Cache locally for quick startup
          await AsyncStorage.setItem("cachedInterests", JSON.stringify(snap.data().interests));
        } else {
          // If no Firestore data, check local cache
          const cached = await AsyncStorage.getItem("cachedInterests");
          if (cached) setSelectedInterests(JSON.parse(cached));
        }
      } catch (e) {
        console.error("Failed to load interests", e);
      }
    };

    loadInterests();
  }, [user]);

  // Save updated interests to Firestore
  const handleSave = async () => {
    if (!user) return;

    if (selectedInterests.length < 5) {
      Alert.alert("Error", "Please select at least 5 interests before saving.");
      return;
    }

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { interests: selectedInterests });

      // Update cache
      await AsyncStorage.setItem("cachedInterests", JSON.stringify(selectedInterests));

      navigation.goBack();
    } catch (e) {
      console.error("Failed to save interests", e);
    }
  };

  // Merge default + custom interests for display
  const allInterests = [
    ...INTEREST_OPTIONS,
    ...selectedInterests.filter(i => !INTEREST_OPTIONS.includes(i))
  ];

  return (
    <SafeAreaView 
      style={[styles.container, { backgroundColor: isDarkMode ? "#16181a" : "#fff" }]} 
      edges={['left', 'right', 'bottom']}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.headerText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
          Select Your Interests
        </Text>
        <Text style={[styles.subText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
          Meet friends and join realms with people that have similar interests
        </Text>
        <Text style={[styles.subText, { color: isDarkMode ? "#fff" : "#1f526b" }]}>
          You must choose at least <Text style={{ fontWeight: 'bold', fontSize: 14 }}>5</Text>
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {allInterests.map((interest, index) => {
            const isSelected = selectedInterests.includes(interest);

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
                key={`${interest}-${index}`}
                onPress={() => toggleInterest(interest)}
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
                  {interest}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={{ fontSize: 14, marginBottom: 5, color: isDarkMode ? "#fff" : "#1f526b" }}>
            Add custom interest
          </Text>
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
              value={customInterest}
              onChangeText={setCustomInterest}
              placeholder="Enter custom interest"
              placeholderTextColor={isDarkMode ? "#fff" : "#7a8c99"}
            />
            <TouchableOpacity
              onPress={addCustomInterest}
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
  container: { flex: 1, paddingHorizontal: 15, justifyContent: 'flex-start' },
  headerText: { fontSize: 18, marginBottom: 10, marginTop: 30, fontWeight: 'bold' },
  subText: { fontSize: 12, marginBottom: 10, marginLeft: 2 },
});
