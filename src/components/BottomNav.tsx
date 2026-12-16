import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { APP_TABS, type Screen } from "../types";
import { COLORS } from "../theme";

type Props = {
  activeTab: Screen;
  onTabChange: (tab: Screen) => void;
};

/**
 * Primary tab navigation. It sits directly under the header, matching the
 * locked reference composition.
 */
export default function BottomNav({ activeTab, onTabChange }: Props) {
  return (
    <View style={styles.navigation}>
      {APP_TABS.map((tab) => {
        const active = activeTab === tab;

        return (
          <Pressable
            key={tab}
            onPress={() => onTabChange(tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${tab} tab`}
            style={({ pressed }) => [
              styles.navButton,
              active && styles.activeNavButton,
              pressed && styles.pressedNavButton,
            ]}
          >
            <Text style={[styles.navText, active && styles.activeNavText]}>
              {tab}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  navigation: {
    height: 52,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 30,
    marginHorizontal: 9,
    marginTop: 12,
    padding: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  navButton: {
    flex: 1,
    borderRadius: 24,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  activeNavButton: {
    backgroundColor: COLORS.selectedBlue,
  },
  pressedNavButton: {
    opacity: 0.78,
  },
  navText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.black,
  },
  activeNavText: {
    color: COLORS.darkBlue,
  },
});
