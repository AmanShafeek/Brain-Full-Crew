import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useNotes } from "@/context/NotesContext";

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getNote, updateNote, deleteNote } = useNotes();

  const note = getNote(id);
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(note?.tags ?? []);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags);
    }
  }, []);

  if (!note) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.mutedForeground} />
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>Note not found</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.primary }]}>
          <Text style={{ color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleSave = () => {
    updateNote(id, { title, content, tags });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setDirty(false);
  };

  const handleDelete = () => {
    Alert.alert("Delete Note", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteNote(id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          router.back();
        },
      },
    ]);
  };

  const handleAddTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      const newTags = [...tags, t];
      setTags(newTags);
      setDirty(true);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTags((prev) => {
      const updated = prev.filter((t) => t !== tag);
      setDirty(true);
      return updated;
    });
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => { if (dirty) handleSave(); else router.back(); }} style={styles.backPress}>
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerActions}>
          {dirty && (
            <Pressable
              onPress={handleSave}
              style={[styles.saveChip, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.saveChipText, { color: colors.primaryForeground }]}>Save</Text>
            </Pressable>
          )}
          <Pressable onPress={handleDelete} hitSlop={8}>
            <Ionicons name="trash-outline" size={22} color={colors.destructive} />
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        <TextInput
          value={title}
          onChangeText={(t) => { setTitle(t); setDirty(true); }}
          placeholder="Title"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.titleInput, { color: colors.foreground, borderBottomColor: colors.border }]}
        />

        <Text style={[styles.dateMeta, { color: colors.mutedForeground }]}>
          Last edited {formatDate(note.updatedAt)}
        </Text>

        <TextInput
          value={content}
          onChangeText={(t) => { setContent(t); setDirty(true); }}
          placeholder="Your thoughts..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.contentInput, { color: colors.foreground }]}
          multiline
          textAlignVertical="top"
        />

        <View style={[styles.tagSection, { borderTopColor: colors.border }]}>
          <View style={styles.tagInputRow}>
            <Ionicons name="pricetag-outline" size={16} color={colors.mutedForeground} />
            <TextInput
              value={tagInput}
              onChangeText={setTagInput}
              placeholder="Add tag..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.tagInput, { color: colors.foreground }]}
              returnKeyType="done"
              onSubmitEditing={handleAddTag}
              onBlur={handleAddTag}
            />
          </View>
          {tags.length > 0 && (
            <View style={styles.tagsRow}>
              {tags.map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() => removeTag(tag)}
                  style={[styles.tagChip, { backgroundColor: colors.muted }]}
                >
                  <Text style={[styles.tagChipText, { color: colors.foreground }]}>{tag}</Text>
                  <Ionicons name="close-circle" size={14} color={colors.mutedForeground} />
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  notFoundText: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  backBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backPress: { padding: 8 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 16 },
  saveChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  saveChipText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  scroll: { flex: 1, padding: 20 },
  titleInput: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    paddingBottom: 12,
    marginBottom: 6,
    borderBottomWidth: 1,
  },
  dateMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 16 },
  contentInput: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    lineHeight: 26,
    minHeight: 300,
  },
  tagSection: {
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 16,
    gap: 12,
  },
  tagInputRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  tagInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  tagChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
