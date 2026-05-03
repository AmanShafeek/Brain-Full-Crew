import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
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
import { useNutrition, type MealType } from "@/context/NutritionContext";

interface AddMealModalProps {
  visible: boolean;
  onClose: () => void;
}

const MEAL_TYPES: { key: MealType; label: string; icon: string }[] = [
  { key: "breakfast", label: "Breakfast", icon: "sunny-outline" },
  { key: "lunch", label: "Lunch", icon: "partly-sunny-outline" },
  { key: "dinner", label: "Dinner", icon: "moon-outline" },
  { key: "snack", label: "Snack", icon: "cafe-outline" },
];

export function AddMealModal({ visible, onClose }: AddMealModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addMeal } = useNutrition();
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [mealType, setMealType] = useState<MealType>("breakfast");

  const handleSave = () => {
    if (!name.trim()) return;
    addMeal({
      name: name.trim(),
      calories: parseFloat(calories) || 0,
      protein: parseFloat(protein) || 0,
      carbs: parseFloat(carbs) || 0,
      fat: parseFloat(fat) || 0,
      mealType,
      date: new Date().toISOString().split("T")[0],
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setName("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    setMealType("breakfast");
    onClose();
  };

  const canSave = !!name.trim();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: insets.top > 0 ? insets.top : 16 }]}>
          <Pressable onPress={onClose} style={styles.headerBtn}>
            <Ionicons name="close" size={24} color={colors.mutedForeground} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Log Meal</Text>
          <Pressable
            onPress={handleSave}
            style={[styles.saveBtn, { backgroundColor: canSave ? colors.nutritionColor : colors.muted }]}
            disabled={!canSave}
          >
            <Text style={[styles.saveBtnText, { color: canSave ? "#fff" : colors.mutedForeground }]}>
              Log
            </Text>
          </Pressable>
        </View>

        <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>MEAL TYPE</Text>
          <View style={styles.mealTypeRow}>
            {MEAL_TYPES.map((mt) => (
              <TouchableOpacity
                key={mt.key}
                onPress={() => setMealType(mt.key)}
                style={[
                  styles.mealTypeBtn,
                  {
                    backgroundColor: mealType === mt.key ? colors.nutritionColor : colors.card,
                    borderColor: mealType === mt.key ? colors.nutritionColor : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={mt.icon as "sunny-outline"}
                  size={20}
                  color={mealType === mt.key ? "#fff" : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.mealTypeLabel,
                    { color: mealType === mt.key ? "#fff" : colors.mutedForeground },
                  ]}
                >
                  {mt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>FOOD NAME</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Oatmeal with berries"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            autoFocus
          />

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>NUTRITION (optional)</Text>
          <View style={styles.macroRow}>
            {[
              { label: "Calories", value: calories, setter: setCalories, unit: "kcal" },
              { label: "Protein", value: protein, setter: setProtein, unit: "g" },
              { label: "Carbs", value: carbs, setter: setCarbs, unit: "g" },
              { label: "Fat", value: fat, setter: setFat, unit: "g" },
            ].map((field) => (
              <View key={field.label} style={[styles.macroField, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <TextInput
                  value={field.value}
                  onChangeText={field.setter}
                  placeholder="0"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="decimal-pad"
                  style={[styles.macroInput, { color: colors.foreground }]}
                />
                <Text style={[styles.macroLabel, { color: colors.mutedForeground }]}>{field.label}</Text>
                <Text style={[styles.macroUnit, { color: colors.mutedForeground }]}>{field.unit}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerBtn: { padding: 4, width: 60 },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    width: 60,
    alignItems: "center",
  },
  saveBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  form: { flex: 1, padding: 20 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 20,
  },
  mealTypeRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  mealTypeBtn: {
    flex: 1,
    minWidth: "44%",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 4,
  },
  mealTypeLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  macroRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  macroField: {
    flex: 1,
    minWidth: "44%",
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: "center",
  },
  macroInput: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  macroLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginTop: 2 },
  macroUnit: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
