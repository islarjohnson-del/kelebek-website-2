import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";

const ios = Platform.OS === "ios";

export default function CustomKeyboardView({ children, inChat }) {
    let kavConfig = {};
    let scrollViewConfig = {};
    
    if (inChat) {
        kavConfig = { keyboardVerticalOffset: 90 };
        scrollViewConfig = { contentContainerStyle: { flex: 1 } };
    }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={ios ? "padding" : "height"}
        {...kavConfig}
    >
        <ScrollView
            style={{ flex: 1 }}
            bouncing={false}
            showsVerticalScrollIndicator={false}
            {...scrollViewConfig}
        >
            {children}
        </ScrollView>
    </KeyboardAvoidingView>
  );
}