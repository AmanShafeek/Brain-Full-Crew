import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface MealEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealType: MealType;
  date: string;
  loggedAt: string;
}

interface NutritionContextValue {
  meals: MealEntry[];
  todaysMeals: MealEntry[];
  addMeal: (meal: Omit<MealEntry, "id" | "loggedAt">) => void;
  deleteMeal: (id: string) => void;
  getTodayTotals: () => { calories: number; protein: number; carbs: number; fat: number };
  getDayMeals: (date: string) => MealEntry[];
}

const NutritionContext = createContext<NutritionContextValue | null>(null);
const STORAGE_KEY = "@brain_crew_nutrition";

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

export function NutritionProvider({ children }: { children: React.ReactNode }) {
  const [meals, setMeals] = useState<MealEntry[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) {
        try {
          setMeals(JSON.parse(val));
        } catch {}
      }
    });
  }, []);

  const persist = useCallback((updated: MealEntry[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const addMeal = useCallback(
    (meal: Omit<MealEntry, "id" | "loggedAt">) => {
      const newMeal: MealEntry = {
        ...meal,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        loggedAt: new Date().toISOString(),
      };
      setMeals((prev) => {
        const updated = [newMeal, ...prev];
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const deleteMeal = useCallback(
    (id: string) => {
      setMeals((prev) => {
        const updated = prev.filter((m) => m.id !== id);
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const getDayMeals = useCallback(
    (date: string) => meals.filter((m) => m.date === date),
    [meals],
  );

  const todaysMeals = meals.filter((m) => m.date === todayDate());

  const getTodayTotals = useCallback(() => {
    return todaysMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: acc.protein + m.protein,
        carbs: acc.carbs + m.carbs,
        fat: acc.fat + m.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
  }, [todaysMeals]);

  return (
    <NutritionContext.Provider
      value={{ meals, todaysMeals, addMeal, deleteMeal, getTodayTotals, getDayMeals }}
    >
      {children}
    </NutritionContext.Provider>
  );
}

export function useNutrition() {
  const ctx = useContext(NutritionContext);
  if (!ctx) throw new Error("useNutrition must be used within NutritionProvider");
  return ctx;
}
