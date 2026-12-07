
import React from "react";

export default function NotesList({
  notes,
  loading,
  onCreate,
  onEdit,
  onDelete
}) {
  if (loading) {
    return <p>Loading notes...</p>;
  }

  return (
    <div className="notes-list">
      <div className="notes-header">
        <h2>My Class Notes</h2>

        <button onClick={onCreate}>
          + Create Note
        </button>
      </div>

      {notes.length === 0 ? (
        <p>You haven't created any notes for this class yet.</p>
      ) : (
        notes.map((note) => (
          <div className="note-card" key={note.id}>
            <h3>{note.title}</h3>

            <p>
              {note.content.length > 150
                ? note.content.substring(0, 150) + "..."
                : note.content}
            </p>

            <button onClick={() => onEdit(note)}>
              Edit
            </button>

            <button onClick={() => onDelete(note.id)}>
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}
