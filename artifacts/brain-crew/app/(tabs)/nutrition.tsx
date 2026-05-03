import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useNutrition, type MealEntry, type MealType } from "@/context/NutritionContext";
import { AddMealModal } from "@/components/AddMealModal";

const MEAL_ICONS: Record<MealType, string> = {
  breakfast: "sunny-outline",
  lunch: "partly-sunny-outline",
  dinner: "moon-outline",
  snack: "cafe-outline",
};

const MEAL_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

const CALORIE_GOAL = 2000;

function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const colors = useColors();
  const pct = Math.min(value / max, 1);
  return (
    <View style={macroBarStyles.container}>
      <View style={macroBarStyles.labelRow}>
        <Text style={[macroBarStyles.label, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[macroBarStyles.val, { color: colors.foreground }]}>{Math.round(value)}g</Text>
      </View>
      <View style={[macroBarStyles.track, { backgroundColor: colors.muted }]}>
        <View style={[macroBarStyles.fill, { width: `${pct * 100}%` as unknown as number, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const macroBarStyles = StyleSheet.create({
  container: { gap: 4 },
  labelRow: { flexDirection: "row", justifyContent: "space-between" },
  label: { fontSize: 12, fontFamily: "Inter_500Medium" },
  val: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  track: { height: 6, borderRadius: 3, overflow: "hidden" },
  fill: { height: 6, borderRadius: 3 },
});

function MealItem({ meal, onDelete }: { meal: MealEntry; onDelete: (id: string) => void }) {
  const colors = useColors();
  return (
    <View style={[mealItemStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={mealItemStyles.left}>
        <Ionicons name={MEAL_ICONS[meal.mealType] as "sunny-outline"} size={20} color={colors.nutritionColor} />
        <View>
          <Text style={[mealItemStyles.name, { color: colors.foreground }]}>{meal.name}</Text>
          {meal.calories > 0 && (
            <Text style={[mealItemStyles.cals, { color: colors.mutedForeground }]}>
              {meal.calories} kcal
              {meal.protein > 0 ? ` · ${meal.protein}g P` : ""}
              {meal.carbs > 0 ? ` · ${meal.carbs}g C` : ""}
              {meal.fat > 0 ? ` · ${meal.fat}g F` : ""}
            </Text>
          )}
        </View>
      </View>
      <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onDelete(meal.id); }} hitSlop={12}>
        <Ionicons name="trash-outline" size={16} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );
}

const mealItemStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
  },
  left: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  name: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cals: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});

export default function NutritionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { todaysMeals, deleteMeal, getTodayTotals } = useNutrition();
  const [showModal, setShowModal] = useState(false);

  const totals = getTodayTotals();
  const caloriePct = Math.min(totals.calories / CALORIE_GOAL, 1);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const grouped = MEAL_ORDER.map((type) => ({
    type,
    meals: todaysMeals.filter((m) => m.mealType === type),
  })).filter((g) => g.meals.length > 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={grouped}
        keyExtractor={(item) => item.type}
        ListHeaderComponent={
          <View style={styles.headerSection}>
            <View style={[styles.pageHeader, { paddingTop: topPad + 12 }]}>
              <Text style={[styles.title, { color: colors.foreground }]}>Nutrition</Text>
              <TouchableOpacity
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowModal(true); }}
                style={[styles.addBtn, { backgroundColor: colors.nutritionColor }]}
              >
                <Ionicons name="add" size={22} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={[styles.calorieCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.calRow}>
                <View>
                  <Text style={[styles.calNum, { color: colors.foreground }]}>
                    {Math.round(totals.calories)}
                  </Text>
                  <Text style={[styles.calLabel, { color: colors.mutedForeground }]}>
                    of {CALORIE_GOAL} kcal
                  </Text>
                </View>
                <View style={[styles.ringOuter, { borderColor: colors.muted }]}>
                  <View
                    style={[
                      styles.ringFill,
                      {
                        borderColor: totals.calories >= CALORIE_GOAL ? "#ef4444" : colors.nutritionColor,
                        borderTopColor: "transparent",
                        transform: [{ rotate: `${caloriePct * 360}deg` }],
                      },
                    ]}
                  />
                  <Text style={[styles.ringPct, { color: colors.foreground }]}>
                    {Math.round(caloriePct * 100)}%
                  </Text>
                </View>
              </View>
              <View style={styles.macros}>
                <MacroBar label="Protein" value={totals.protein} max={150} color="#60a5fa" />
                <MacroBar label="Carbs" value={totals.carbs} max={250} color="#a78bfa" />
                <MacroBar label="Fat" value={totals.fat} max={65} color="#fb923c" />
              </View>
            </View>

            {todaysMeals.length === 0 && (
              <View style={styles.empty}>
                <Ionicons name="leaf-outline" size={48} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nothing logged yet</Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  Track your meals to see your daily nutrition
                </Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.mealGroup}>
            <View style={styles.mealGroupHeader}>
              <Ionicons name={MEAL_ICONS[item.type] as "sunny-outline"} size={16} color={colors.nutritionColor} />
              <Text style={[styles.mealGroupTitle, { color: colors.foreground }]}>
                {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
              </Text>
            </View>
            {item.meals.map((m) => (
              <MealItem key={m.id} meal={m} onDelete={deleteMeal} />
            ))}
          </View>
        )}
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 120 : 100 }]}
        showsVerticalScrollIndicator={false}
      />
      <AddMealModal visible={showModal} onClose={() => setShowModal(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 8 },
  headerSection: { gap: 16, marginBottom: 8 },
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  title: { fontSize: 32, fontFamily: "Inter_700Bold" },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  calorieCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 20,
  },
  calRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  calNum: { fontSize: 40, fontFamily: "Inter_700Bold" },
  calLabel: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  ringOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  ringFill: {
    position: "absolute",
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 6,
  },
  ringPct: { fontSize: 14, fontFamily: "Inter_700Bold" },
  macros: { gap: 10 },
  mealGroup: { marginBottom: 8 },
  mealGroupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  mealGroupTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingTop: 40, gap: 10, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
});
