
import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "../lib/firebase";

export function useNotes(classId, userId) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!classId || !userId) {
      setNotes([]);
      setError(null);
      setLoading(false);
      return;
    }

    setNotes([]);
    setLoading(true);
    setError(null);

    const notesQuery = query(
      collection(db, "notes"),
      where("classId", "==", classId),
      where("ownerId", "==", userId),
      orderBy("updatedAt", "desc")
    );

    const unsubscribe = onSnapshot(
      notesQuery,
      (snapshot) => {
        const fetchedNotes = snapshot.docs.map((noteDoc) => ({
          id: noteDoc.id,
          ...noteDoc.data()
        }));

        setNotes(fetchedNotes);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading notes:", err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [classId, userId]);

  const createNote = async (title, content) => {
    if (!classId || !userId) {
      throw new Error("You must be signed in to create a note.");
    }

    await addDoc(collection(db, "notes"), {
      title: title.trim(),
      content: content.trim(),
      classId,
      ownerId: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  };

  const editNote = async (noteId, title, content) => {
    if (!classId || !userId) {
      throw new Error("You must be signed in to edit a note.");
    }

    await updateDoc(doc(db, "notes", noteId), {
      title: title.trim(),
      content: content.trim(),
      updatedAt: serverTimestamp()
    });
  };

  const removeNote = async (noteId) => {
    if (!classId || !userId) {
      throw new Error("You must be signed in to delete a note.");
    }

    await deleteDoc(doc(db, "notes", noteId));
  };

  return {
    notes,
    loading,
    error,
    createNote,
    editNote,
    removeNote
  };
}
