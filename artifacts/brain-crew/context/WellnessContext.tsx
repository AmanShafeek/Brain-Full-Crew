import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export interface WellnessEntry {
  id: string;
  mood: MoodLevel;
  journal: string;
  energy: number;
  date: string;
  createdAt: string;
}

interface WellnessContextValue {
  entries: WellnessEntry[];
  todaysEntry: WellnessEntry | undefined;
  upsertEntry: (entry: { mood: MoodLevel; journal: string; energy: number }) => void;
  deleteEntry: (id: string) => void;
  getRecentEntries: (days: number) => WellnessEntry[];
}

const WellnessContext = createContext<WellnessContextValue | null>(null);
const STORAGE_KEY = "@brain_crew_wellness";

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

export function WellnessProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<WellnessEntry[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) {
        try {
          setEntries(JSON.parse(val));
        } catch {}
      }
    });
  }, []);

  const persist = useCallback((updated: WellnessEntry[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const upsertEntry = useCallback(
    (data: { mood: MoodLevel; journal: string; energy: number }) => {
      const today = todayDate();
      setEntries((prev) => {
        const existing = prev.find((e) => e.date === today);
        let updated: WellnessEntry[];
        if (existing) {
          updated = prev.map((e) =>
            e.date === today ? { ...e, ...data, createdAt: new Date().toISOString() } : e,
          );
        } else {
          const newEntry: WellnessEntry = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            ...data,
            date: today,
            createdAt: new Date().toISOString(),
          };
          updated = [newEntry, ...prev];
        }
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const deleteEntry = useCallback(
    (id: string) => {
      setEntries((prev) => {
        const updated = prev.filter((e) => e.id !== id);
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const todaysEntry = entries.find((e) => e.date === todayDate());

  const getRecentEntries = useCallback(
    (days: number) => {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      return entries
        .filter((e) => new Date(e.date) >= cutoff)
        .sort((a, b) => b.date.localeCompare(a.date));
    },
    [entries],
  );

  return (
    <WellnessContext.Provider
      value={{ entries, todaysEntry, upsertEntry, deleteEntry, getRecentEntries }}
    >
      {children}
    </WellnessContext.Provider>
  );
}

export function useWellness() {
  const ctx = useContext(WellnessContext);
  if (!ctx) throw new Error("useWellness must be used within WellnessProvider");
  return ctx;
}
