import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface NotesContextValue {
  notes: Note[];
  addNote: (note: { title: string; content: string; tags: string[] }) => Note;
  updateNote: (id: string, updates: { title?: string; content?: string; tags?: string[] }) => void;
  deleteNote: (id: string) => void;
  getNote: (id: string) => Note | undefined;
}

const NotesContext = createContext<NotesContextValue | null>(null);

const STORAGE_KEY = "@brain_crew_notes";

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) {
        try {
          setNotes(JSON.parse(val));
        } catch {}
      }
    });
  }, []);

  const persist = useCallback((updated: Note[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const addNote = useCallback(
    (note: { title: string; content: string; tags: string[] }): Note => {
      const now = new Date().toISOString();
      const newNote: Note = {
        ...note,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => {
        const updated = [newNote, ...prev];
        persist(updated);
        return updated;
      });
      return newNote;
    },
    [persist],
  );

  const updateNote = useCallback(
    (id: string, updates: { title?: string; content?: string; tags?: string[] }) => {
      setNotes((prev) => {
        const updated = prev.map((n) =>
          n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n,
        );
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const deleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => {
        const updated = prev.filter((n) => n.id !== id);
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const getNote = useCallback((id: string) => notes.find((n) => n.id === id), [notes]);

  return (
    <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote, getNote }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error("useNotes must be used within NotesProvider");
  return ctx;
}
