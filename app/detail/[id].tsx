import { Link, router, useLocalSearchParams, useNavigation, usePreventZoomTransitionDismissal } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { CARDS } from "../../src/cards";
import { timing } from "../../src/timing";

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const card = CARDS.find((c) => c.id === id) ?? CARDS[0];
  const navigation = useNavigation();
  // Swipe down closes the screen; the left edge does not.
  usePreventZoomTransitionDismissal({ unstable_dismissalBoundsRect: { minX: 40 } });
  const { width } = useWindowDimensions();
  // Time from the tap (touch up) to the start of this screen's push transition.
  const [delay, setDelay] = useState<number | null>(null);
  useEffect(
    () =>
      navigation.addListener("transitionStart" as never, (e: { data: { closing: boolean } }) => {
        if (!e.data.closing) setDelay(Date.now() - timing.tappedAt);
      }),
    [navigation],
  );

  return (
    <ScrollView style={styles.screen} bounces={false}>
      <Link.AppleZoomTarget>
        <View style={StyleSheet.flatten([styles.hero, { width, backgroundColor: card.color }])} />
      </Link.AppleZoomTarget>
      <View style={styles.body}>
        <Text style={styles.title}>{card.title}</Text>
        <Text style={styles.delay}>{delay == null ? " " : `Push started ${delay} ms after it was requested`}</Text>
        <Pressable
          testID="close-and-reopen"
          style={styles.button}
          onPress={() => {
            // Close (zoom back onto the card), then open the screen again 400 ms later: the card is
            // back in place by then, but the closing transition is not complete yet.
            router.back();
            setTimeout(() => {
              timing.tappedAt = Date.now();
              router.push({ pathname: "/detail/[id]", params: { id: card.id } });
            }, 400);
          }}>
          <Text style={styles.buttonText}>Close, then reopen after 400 ms</Text>
        </Pressable>
        {Array.from({ length: 6 }, (_, i) => (
          <View key={i} style={[styles.line, { width: `${90 - i * 9}%` }]} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FAF7F2" },
  hero: { height: 380 },
  body: { padding: 20, gap: 12 },
  title: { fontSize: 32, fontWeight: "700", color: "#1E1E1E" },
  delay: { fontSize: 17, fontWeight: "600", color: "#C0392B" },
  button: { backgroundColor: "#1E1E1E", borderRadius: 14, paddingVertical: 14, alignItems: "center", marginVertical: 8 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
  line: { height: 12, borderRadius: 6, backgroundColor: "#E6E0D8" },
});
