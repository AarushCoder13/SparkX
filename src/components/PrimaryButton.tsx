import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { COLORS } from "../theme";

type Variant = "action" | "teal" | "green" | "yellow" | "outline";

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export default function PrimaryButton({
  label,
  onPress,
  variant = "action",
  disabled = false,
  style,
  accessibilityHint,
}: Props) {
  const variantStyle = variantStyles[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        variantStyle,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.label, textStyles[variant]]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 43,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    cursor: "pointer",
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
});

const variantStyles = StyleSheet.create({
  action: {
    backgroundColor: COLORS.action,
  },
  teal: {
    backgroundColor: COLORS.teal,
  },
  green: {
    backgroundColor: COLORS.green,
  },
  yellow: {
    backgroundColor: COLORS.yellow,
  },
  outline: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.darkBlue,
  },
});

const textStyles = StyleSheet.create({
  action: {
    color: COLORS.white,
  },
  teal: {
    color: COLORS.black,
  },
  green: {
    color: COLORS.black,
  },
  yellow: {
    color: COLORS.black,
  },
  outline: {
    color: COLORS.darkBlue,
  },
});
