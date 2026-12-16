import React, { type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../theme";

type Props = {
  title?: string;
  children: ReactNode;
  tone?: "light" | "teal" | "green" | "yellow" | "white";
};

export default function InfoCard({
  title,
  children,
  tone = "light",
}: Props) {
  return (
    <View style={[styles.card, tones[tone]]}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
});

const tones = StyleSheet.create({
  light: {
    backgroundColor: COLORS.lightBlue,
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
  white: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.darkBlue,
  },
});
