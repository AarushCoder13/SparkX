import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";
import BottomNav from "./src/components/BottomNav";
import CheckScreen from "./src/screens/CheckScreen";
import LearnScreen from "./src/screens/LearnScreen";
import RewriteScreen from "./src/screens/RewriteScreen";
import SupportScreen from "./src/screens/SupportScreen";
import { registerServiceWorker } from "./src/web/registerServiceWorker";
import { COLORS, LAYOUT } from "./src/theme";
import type { SafetyResult, Screen } from "./src/types";

export default function App() {
  const [screen, setScreen] = useState<Screen>("Check");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<SafetyResult | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [screen]);

  const changeScreen = useCallback((next: Screen) => {
    setScreen(next);
  }, []);

  const updateMessage = useCallback((value: string) => {
    setMessage(value);
    setResult(null);
  }, []);

  function renderScreen() {
    switch (screen) {
      case "Check":
        return (
          <CheckScreen
            message={message}
            onChangeMessage={updateMessage}
            result={result}
            onResult={setResult}
            onOpenRewrite={() => changeScreen("Rewrite")}
            onOpenSupport={() => changeScreen("Support")}
          />
        );
      case "Rewrite":
        return (
          <RewriteScreen
            message={message}
            onChangeMessage={updateMessage}
            onOpenSupport={() => changeScreen("Support")}
            onOpenCheck={() => changeScreen("Check")}
          />
        );
      case "Support":
        return <SupportScreen />;
      case "Learn":
        return <LearnScreen />;
      default:
        return null;
    }
  }

  return (
    <SafeAreaProvider>
      <StatusBar backgroundColor={COLORS.blue} barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.app}>
          <View style={styles.header}>
            <View
              style={styles.logoPlaceholder}
              accessible
              accessibilityRole="image"
              accessibilityLabel="Nexus logo"
            >
              <Text style={styles.logoSymbol}>✥</Text>
            </View>

            <Text
              style={styles.brand}
              accessibilityRole="header"
              accessibilityLabel="Nexus"
            >
              NEXUS
            </Text>
          </View>

          <View style={styles.navigationWrap}>
            <BottomNav activeTab={screen} onTabChange={changeScreen} />
          </View>

          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
          >
            {renderScreen()}
          </ScrollView>

          <View style={styles.privacyFooter}>
            <Text style={styles.lock} accessibilityLabel="Private">
              🔒
            </Text>
            <Text style={styles.privacyText}>
              Messages Checked On This Device
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  app: {
    flex: 1,
    width: "100%",
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: "center",
    backgroundColor: COLORS.white,
  },
  header: {
    height: 108,
    backgroundColor: COLORS.blue,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 15,
    flexShrink: 0,
  },
  logoPlaceholder: {
    width: 55,
    height: 55,
    alignItems: "center",
    justifyContent: "center",
  },
  logoSymbol: {
    fontSize: 43,
    color: COLORS.darkBlue,
    lineHeight: 50,
  },
  brand: {
    fontSize: 34,
    fontWeight: "800",
    color: COLORS.darkBlue,
    letterSpacing: 0.5,
  },
  navigationWrap: {
    width: "100%",
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: "center",
    flexShrink: 0,
  },
  scroll: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    gap: 16,
  },
  privacyFooter: {
    minHeight: 44,
    marginHorizontal: 17,
    marginBottom: 20,
    borderRadius: 30,
    backgroundColor: COLORS.footerBlue,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 8,
    gap: 9,
    flexShrink: 0,
  },
  lock: {
    fontSize: 19,
  },
  privacyText: {
    flex: 1,
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
});
