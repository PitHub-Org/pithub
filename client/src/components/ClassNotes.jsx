
import React, { useState } from "react";
import { useNotes } from "../hooks/useNotes";

const ClassNotes = ({ classId, userId }) => {
  const {
    notes,
    loading,
    error,
    createNote,
    editNote,
    removeNote
  } = useNotes(classId, userId);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const resetForm = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      setMessage("Please enter both a title and note content.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      if (editingId) {
        await editNote(editingId, title, content);
        setMessage("Note updated successfully!");
      } else {
        await createNote(title, content);
        setMessage("Note saved successfully!");
      }

      setTitle("");
      setContent("");
      setEditingId(null);
    } catch (err) {
      console.error("Error saving note:", err);
      setMessage("Could not save your note. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditingId(note.id);
    setMessage("");
  };

  const handleDelete = async (noteId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    try {
      await removeNote(noteId);
      if (editingId === noteId) resetForm();
      setMessage("Note deleted.");
    } catch (err) {
      console.error("Error deleting note:", err);
      setMessage("Could not delete your note. Please try again.");
    }
  };
  if (!classId || !userId) {
    return (
    <section className="class-notes-section">
      <h2>My Private Class Notes</h2>
      <p>Please sign in to create and view your private notes.</p>
    </section>
    );
  }
  return (
    <section className="class-notes-section">
      <h2>My Private Class Notes</h2>
      <p>
        Your notes are private. Only you can view and manage the notes
        you create in this class.
      </p>

      <form onSubmit={handleSubmit} className="class-notes-form">
        <h3>{editingId ? "Edit Note" : "Create a Note"}</h3>

        <label htmlFor="note-title">Note Title</label>
        <input
          id="note-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Example: Chapter 1 Study Notes"
          maxLength={120}
          required
        />

        <label htmlFor="note-content">Your Notes</label>
        <textarea
          id="note-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write your study notes here..."
          rows={7}
          required
        />

        <div className="class-notes-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
                ? "Update Note"
                : "Save Note"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>

        {message && <p role="status">{message}</p>}
      </form>

      <div className="saved-notes">
        <h3>My Saved Notes ({notes.length})</h3>

        {loading && <p>Loading your notes...</p>}

        {error && (
          <p role="alert">
            Could not load notes: {error}
          </p>
        )}

        {!loading && !error && notes.length === 0 && (
          <p>You haven't created any notes for this class yet.</p>
        )}

        {!loading && notes.map((note) => (
          <article key={note.id} className="saved-note">
            <h4>{note.title}</h4>
            <p style={{ whiteSpace: "pre-wrap" }}>
              {note.content}
            </p>

            <div className="saved-note-actions">
              <button
                type="button"
                onClick={() => handleEdit(note)}
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDelete(note.id)}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default ClassNotes;
