import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CARDS } from "../src/cards";
import { timing } from "../src/timing";


export default function List() {
  const insets = useSafeAreaInsets();
  const cardWidth = Math.floor((useWindowDimensions().width - 32 - 14) / 2);
  // Link.AppleZoom passes its child through a Slot, which needs a flat style object.
  // A dot where the finger lands, so the recording shows when each tap happens.
  const [dot, setDot] = useState<{ x: number; y: number; key: number } | null>(null);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16 }}>
      <Text style={styles.heading}>Zoom transition</Text>
      <View style={styles.grid}>
        {CARDS.map((card) => (
          <Link key={card.id} href={{ pathname: "/detail/[id]", params: { id: card.id } }} push asChild>
            <Pressable
              onPressIn={(e) => {
                const key = Date.now();
                setDot({ x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, key });
                setTimeout(() => setDot((d) => (d?.key === key ? null : d)), 350);
              }}
              onPress={() => {
                timing.tappedAt = Date.now();
              }}>
              <Link.AppleZoom>
                <View style={StyleSheet.flatten([styles.card, { width: cardWidth, height: Math.round(cardWidth * 1.25), backgroundColor: card.color }])}>
                  <Text style={styles.cardTitle}>{card.title}</Text>
                </View>
              </Link.AppleZoom>
            </Pressable>
          </Link>
        ))}
      </View>
      {dot ? <View pointerEvents="none" style={[styles.dot, { left: dot.x - 28 - 16, top: dot.y - 28 - insets.top - 12 }]} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FAF7F2" },
  heading: { fontSize: 30, fontWeight: "700", marginBottom: 16, color: "#1E1E1E" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  card: { borderRadius: 22, justifyContent: "flex-end", padding: 14 },
  cardTitle: { color: "white", fontSize: 18, fontWeight: "700" },
  dot: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.55)",
    borderWidth: 3,
    borderColor: "rgba(0,0,0,0.45)",
  },
});
