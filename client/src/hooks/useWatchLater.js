import { useState, useEffect } from 'react';
import { doc, setDoc, deleteDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

// Stored in the 'favorites' collection with entityType 'watchlater'
// Usage: const { isSaved, toggleWatchLater, loading } = useWatchLater(fileId);
export const useWatchLater = (fileId) => {
	const { user } = useAuth();
	const [isSaved, setIsSaved] = useState(false);
	const [loading, setLoading] = useState(true);

	const watchLaterId = user && fileId ? `${user.uid}_watchlater_${fileId}` : null;

	useEffect(() => {
		if (!watchLaterId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		const ref = doc(db, 'favorites', watchLaterId);
		const unsubscribe = onSnapshot(ref, (snap) => {
			setIsSaved(snap.exists());
			setLoading(false);
		}, (err) => {
			console.error('Watch later read failed:', err);
			setLoading(false);
		});
		return () => unsubscribe();
	}, [watchLaterId]);

	const toggleWatchLater = async () => {
		if (!user || !fileId) return;
		const ref = doc(db, 'favorites', watchLaterId);
		try {
			if (isSaved) {
				await deleteDoc(ref);
			} else {
				await setDoc(ref, {
					userId: user.uid,
					entityType: 'watchlater',
					entityId: fileId,
					createdAt: serverTimestamp(),
				});
			}
		} catch (err) {
			console.error('Failed to toggle watch later:', err);
		}
	};

	return { isSaved, toggleWatchLater, loading };
};
