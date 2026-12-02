import {
  BottomSheet,
  Button,
  Host,
  VStack,
  Group,
  ColorPicker,
} from "@expo/ui/swift-ui";
import { useState } from "react";
import { Text, View, StyleSheet } from "react-native";
import { presentationDetents } from "@expo/ui/swift-ui/modifiers";

export default function ColorPickerIOS() {
  const [color, setColor] = useState("#FF6347");
  return (
    <View style={styles.container}>
      <Host>
        <ColorPicker selection={color} onSelectionChange={setColor} />
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
