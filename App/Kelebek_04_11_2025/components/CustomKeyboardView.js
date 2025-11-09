import { KeyboardAvoidingView, Platform, View } from "react-native";

const ios = Platform.OS === "ios";

export default function CustomKeyboardView({ children, inChat }) {
  // Offset tweak (e.g., to clear navigation header space)
  const kavConfig = inChat ? { keyboardVerticalOffset: 90 } : {};

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={ios ? "padding" : "height"}
      {...kavConfig}
    >
      {/* We use a simple View here — no ScrollView */}
      <View style={{ flex: 1 }}>
        {children}
      </View>
    </KeyboardAvoidingView>
  );
}
