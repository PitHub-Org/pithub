
import React, { useEffect, useState } from "react";

export default function NoteEditor({
  note,
  onSave,
  onCancel
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(note?.title || "");
    setContent(note?.content || "");
  }, [note]);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      alert("Please enter a title and some notes.");
      return;
    }

    try {
      setSaving(true);
      await onSave(title.trim(), content);
    } catch (error) {
      console.error("Error saving note:", error);
      alert("Could not save your note.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="note-editor">
      <h2>{note ? "Edit Note" : "Create Note"}</h2>

      <label>Note Title</label>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Example: Chapter 1 Study Notes"
      />

      <label>Write Your Notes</label>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Start writing your study notes..."
        rows={12}
      />

      <button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Note"}
      </button>

      <button onClick={onCancel} disabled={saving}>
        Cancel
      </button>
    </div>
  );
}
