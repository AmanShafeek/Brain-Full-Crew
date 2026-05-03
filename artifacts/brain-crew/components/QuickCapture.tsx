import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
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

interface QuickCaptureProps {
  visible: boolean;
  onClose: () => void;
}

export function QuickCapture({ visible, onClose }: QuickCaptureProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addNote } = useNotes();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const contentRef = useRef<TextInput>(null);

  const handleSave = () => {
    if (!content.trim() && !title.trim()) return;
    addNote({
      title: title.trim() || "Quick Note",
      content: content.trim(),
      tags,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTitle("");
    setContent("");
    setTagInput("");
    setTags([]);
    onClose();
  };

  const handleAddTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags((prev) => [...prev, t]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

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
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>New Note</Text>
          <Pressable
            onPress={handleSave}
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            disabled={!content.trim() && !title.trim()}
          >
            <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save</Text>
          </Pressable>
        </View>

        <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.titleInput, { color: colors.foreground, borderBottomColor: colors.border }]}
            returnKeyType="next"
            onSubmitEditing={() => contentRef.current?.focus()}
          />
          <TextInput
            ref={contentRef}
            value={content}
            onChangeText={setContent}
            placeholder="What's on your mind..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.contentInput, { color: colors.foreground }]}
            multiline
            textAlignVertical="top"
            autoFocus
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
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerBtn: {
    padding: 4,
    width: 60,
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    width: 60,
    alignItems: "center",
  },
  saveBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  form: {
    flex: 1,
    padding: 20,
  },
  titleInput: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
  },
  contentInput: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    lineHeight: 26,
    minHeight: 200,
  },
  tagSection: {
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 16,
    gap: 12,
  },
  tagInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tagInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  tagChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});
