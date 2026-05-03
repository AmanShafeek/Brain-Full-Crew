import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useNotes } from "@/context/NotesContext";
import { useNutrition } from "@/context/NutritionContext";
import { useWellness } from "@/context/WellnessContext";
import { NoteCard } from "@/components/NoteCard";
import { QuickCapture } from "@/components/QuickCapture";
import { AddMealModal } from "@/components/AddMealModal";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const MOOD_LABELS: Record<number, string> = {
  1: "Rough",
  2: "Low",
  3: "Okay",
  4: "Good",
  5: "Great",
};

const MOOD_COLORS: Record<number, string> = {
  1: "#ef4444",
  2: "#f97316",
  3: "#eab308",
  4: "#22c55e",
  5: "#3b82f6",
};

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { notes } = useNotes();
  const { todaysMeals, getTodayTotals } = useNutrition();
  const { todaysEntry } = useWellness();
  const [showCapture, setShowCapture] = useState(false);
  const [showMeal, setShowMeal] = useState(false);

  const totals = getTodayTotals();
  const recentNotes = notes.slice(0, 3);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 120 : 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.greetingRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>{getGreeting()}</Text>
            <Text style={[styles.crewTitle, { color: colors.foreground }]}>The Crew</Text>
          </View>
          <View style={[styles.crewBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="flash" size={18} color={colors.primaryForeground} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="document-text" size={20} color={colors.noteColor} />
            <Text style={[styles.statNum, { color: colors.foreground }]}>{notes.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Notes</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="leaf" size={20} color={colors.nutritionColor} />
            <Text style={[styles.statNum, { color: colors.foreground }]}>{todaysMeals.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Meals today</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="heart" size={20} color={colors.wellnessColor} />
            <Text style={[styles.statNum, { color: todaysEntry ? MOOD_COLORS[todaysEntry.mood] : colors.foreground }]}>
              {todaysEntry ? MOOD_LABELS[todaysEntry.mood] : "—"}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Mood</Text>
          </View>
        </View>

        {totals.calories > 0 && (
          <View style={[styles.calorieCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.calorieHeader}>
              <Ionicons name="flame" size={16} color={colors.nutritionColor} />
              <Text style={[styles.calorieTitle, { color: colors.foreground }]}>
                {Math.round(totals.calories)} kcal today
              </Text>
            </View>
            <View style={styles.macroRow}>
              {[
                { label: "Protein", val: totals.protein, color: "#60a5fa" },
                { label: "Carbs", val: totals.carbs, color: "#a78bfa" },
                { label: "Fat", val: totals.fat, color: "#fb923c" },
              ].map((m) => (
                <View key={m.label} style={styles.macroItem}>
                  <Text style={[styles.macroVal, { color: m.color }]}>{Math.round(m.val)}g</Text>
                  <Text style={[styles.macroLabel, { color: colors.mutedForeground }]}>{m.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.quickActions}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowCapture(true); }}
              style={[styles.actionBtn, { backgroundColor: colors.noteColor + "22", borderColor: colors.noteColor + "44" }]}
            >
              <Ionicons name="pencil" size={22} color={colors.noteColor} />
              <Text style={[styles.actionLabel, { color: colors.noteColor }]}>New Note</Text>
            </Pressable>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowMeal(true); }}
              style={[styles.actionBtn, { backgroundColor: colors.nutritionColor + "22", borderColor: colors.nutritionColor + "44" }]}
            >
              <Ionicons name="restaurant" size={22} color={colors.nutritionColor} />
              <Text style={[styles.actionLabel, { color: colors.nutritionColor }]}>Log Meal</Text>
            </Pressable>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(tabs)/wellness"); }}
              style={[styles.actionBtn, { backgroundColor: colors.wellnessColor + "22", borderColor: colors.wellnessColor + "44" }]}
            >
              <Ionicons name="heart" size={22} color={colors.wellnessColor} />
              <Text style={[styles.actionLabel, { color: colors.wellnessColor }]}>Check In</Text>
            </Pressable>
          </View>
        </View>

        {recentNotes.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.sectionRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Notes</Text>
              <Pressable onPress={() => router.push("/(tabs)/notes")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </Pressable>
            </View>
            {recentNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </View>
        )}

        {notes.length === 0 && todaysMeals.length === 0 && !todaysEntry && (
          <View style={[styles.emptyState, { borderColor: colors.border }]}>
            <Ionicons name="hardware-chip-outline" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Your crew is ready</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Capture a note, log a meal, or check in with your mood to get started.
            </Text>
          </View>
        )}
      </ScrollView>

      <QuickCapture visible={showCapture} onClose={() => setShowCapture(false)} />
      <AddMealModal visible={showMeal} onClose={() => setShowMeal(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 24 },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: { fontSize: 14, fontFamily: "Inter_400Regular" },
  crewTitle: { fontSize: 32, fontFamily: "Inter_700Bold", marginTop: 2 },
  crewBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 6,
  },
  statNum: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  calorieCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  calorieHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  calorieTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  macroRow: { flexDirection: "row", justifyContent: "space-around" },
  macroItem: { alignItems: "center", gap: 2 },
  macroVal: { fontSize: 16, fontFamily: "Inter_700Bold" },
  macroLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  quickActions: { gap: 12 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  actionsRow: { flexDirection: "row", gap: 10 },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 8,
  },
  actionLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  recentSection: { gap: 12 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  seeAll: { fontSize: 14, fontFamily: "Inter_500Medium" },
  emptyState: {
    alignItems: "center",
    padding: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: "dashed",
    gap: 12,
    marginTop: 20,
  },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
});
