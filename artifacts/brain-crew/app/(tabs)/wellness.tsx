import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWellness, type MoodLevel, type WellnessEntry } from "@/context/WellnessContext";

const MOODS: { level: MoodLevel; label: string; icon: string; color: string }[] = [
  { level: 1, label: "Rough", icon: "thunderstorm-outline", color: "#ef4444" },
  { level: 2, label: "Low", icon: "cloudy-outline", color: "#f97316" },
  { level: 3, label: "Okay", icon: "partly-sunny-outline", color: "#eab308" },
  { level: 4, label: "Good", icon: "sunny-outline", color: "#22c55e" },
  { level: 5, label: "Great", icon: "sparkles-outline", color: "#3b82f6" },
];

const ENERGY_LABELS: Record<number, string> = { 1: "Drained", 2: "Low", 3: "Moderate", 4: "Charged", 5: "Peak" };

function HistoryCard({ entry }: { entry: WellnessEntry }) {
  const colors = useColors();
  const mood = MOODS.find((m) => m.level === entry.mood)!;
  const date = new Date(entry.date);
  const label = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return (
    <View style={[histStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={histStyles.top}>
        <View style={[histStyles.moodBadge, { backgroundColor: mood.color + "22" }]}>
          <Ionicons name={mood.icon as "sparkles-outline"} size={18} color={mood.color} />
          <Text style={[histStyles.moodLabel, { color: mood.color }]}>{mood.label}</Text>
        </View>
        <Text style={[histStyles.date, { color: colors.mutedForeground }]}>{label}</Text>
      </View>
      {entry.journal ? (
        <Text style={[histStyles.journal, { color: colors.foreground }]} numberOfLines={3}>
          {entry.journal}
        </Text>
      ) : null}
      <View style={[histStyles.energyRow]}>
        <Ionicons name="flash-outline" size={12} color={colors.mutedForeground} />
        <Text style={[histStyles.energyText, { color: colors.mutedForeground }]}>
          Energy: {ENERGY_LABELS[entry.energy]}
        </Text>
      </View>
    </View>
  );
}

const histStyles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
    gap: 10,
  },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  moodBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  moodLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  date: { fontSize: 12, fontFamily: "Inter_400Regular" },
  journal: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  energyRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  energyText: { fontSize: 12, fontFamily: "Inter_400Regular" },
});

export default function WellnessScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { todaysEntry, upsertEntry, getRecentEntries } = useWellness();

  const [selectedMood, setSelectedMood] = useState<MoodLevel>(todaysEntry?.mood ?? 3);
  const [journal, setJournal] = useState(todaysEntry?.journal ?? "");
  const [energy, setEnergy] = useState(todaysEntry?.energy ?? 3);
  const [saved, setSaved] = useState(false);

  const recent = getRecentEntries(14).filter((e) => {
    const today = new Date().toISOString().split("T")[0];
    return e.date !== today;
  });

  const handleSave = () => {
    upsertEntry({ mood: selectedMood, journal, energy });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const currentMood = MOODS.find((m) => m.level === selectedMood)!;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 120 : 100 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Wellness</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>How are you today?</Text>

      <View style={[styles.moodCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.moodPickerRow}>
          {MOODS.map((mood) => (
            <TouchableOpacity
              key={mood.level}
              onPress={() => {
                setSelectedMood(mood.level);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSaved(false);
              }}
              style={[
                styles.moodBtn,
                {
                  backgroundColor: selectedMood === mood.level ? mood.color + "22" : colors.muted,
                  borderWidth: selectedMood === mood.level ? 2 : 0,
                  borderColor: selectedMood === mood.level ? mood.color : "transparent",
                },
              ]}
            >
              <Ionicons name={mood.icon as "sparkles-outline"} size={26} color={selectedMood === mood.level ? mood.color : colors.mutedForeground} />
              <Text style={[styles.moodBtnLabel, { color: selectedMood === mood.level ? mood.color : colors.mutedForeground }]}>
                {mood.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.energyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.energyHeader}>
          <Ionicons name="flash" size={16} color={colors.primary} />
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Energy Level</Text>
          <Text style={[styles.energyLabel, { color: colors.primary }]}>{ENERGY_LABELS[energy]}</Text>
        </View>
        <View style={styles.energyBtns}>
          {[1, 2, 3, 4, 5].map((lvl) => (
            <TouchableOpacity
              key={lvl}
              onPress={() => {
                setEnergy(lvl);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSaved(false);
              }}
              style={[
                styles.energyDot,
                {
                  backgroundColor: lvl <= energy ? colors.primary : colors.muted,
                  transform: [{ scale: lvl === energy ? 1.2 : 1 }],
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={[styles.journalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.journalHeader}>
          <Ionicons name="book-outline" size={16} color={colors.wellnessColor} />
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Journal</Text>
        </View>
        <TextInput
          value={journal}
          onChangeText={(t) => { setJournal(t); setSaved(false); }}
          placeholder="Write a few thoughts about your day..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.journalInput, { color: colors.foreground }]}
          multiline
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        onPress={handleSave}
        style={[styles.saveBtn, { backgroundColor: saved ? "#22c55e" : colors.wellnessColor }]}
      >
        <Ionicons name={saved ? "checkmark-circle" : "save-outline"} size={20} color="#fff" />
        <Text style={styles.saveBtnText}>{saved ? "Saved" : "Save Check-in"}</Text>
      </TouchableOpacity>

      {recent.length > 0 && (
        <View style={styles.historySection}>
          <Text style={[styles.historyTitle, { color: colors.foreground }]}>Recent History</Text>
          {recent.map((entry) => (
            <HistoryCard key={entry.id} entry={entry} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  title: { fontSize: 32, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 16, fontFamily: "Inter_400Regular", marginTop: -8 },
  moodCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  moodPickerRow: { flexDirection: "row", gap: 8 },
  moodBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  moodBtnLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  energyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  energyHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", flex: 1 },
  energyLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  energyBtns: { flexDirection: "row", gap: 12, justifyContent: "center" },
  energyDot: { width: 36, height: 36, borderRadius: 18 },
  journalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  journalHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  journalInput: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
    minHeight: 120,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  historySection: { gap: 12, marginTop: 8 },
  historyTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
});
