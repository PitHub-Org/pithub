import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

export const useWatchLaterPage = () => {
	const { user } = useAuth();
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [files, setFiles] = useState([]);

	useEffect(() => {
		if (!user) {
			setLoading(false);
			return;
		}

		const q = query(
			collection(db, 'favorites'),
			where('userId', '==', user.uid),
			where('entityType', '==', 'watchlater')
		);

		const unsubscribe = onSnapshot(q, async (snapshot) => {
			try {
				const fetched = [];
				for (const d of snapshot.docs) {
					const fileId = d.data().entityId;
					try {
						const fileSnap = await getDoc(doc(db, 'files', fileId));
						if (fileSnap.exists()) {
							fetched.push({ id: fileSnap.id, ...fileSnap.data() });
						}
					} catch (e) {
						console.error(`Failed to fetch upload ${fileId}:`, e);
					}
				}
				setFiles(fetched);
				setLoading(false);
			} catch (err) {
				console.error('Error fetching watch later:', err);
				setError('Failed to load Watch Later.');
				setLoading(false);
			}
		}, (err) => {
			console.error('onSnapshot error:', err);
			setError('Failed to load Watch Later.');
			setLoading(false);
		});

		return () => unsubscribe();
	}, [user]);

	// Called after a file is opened: remove it from the list
	const removeFromWatchLater = async (fileId) => {
		if (!user) return;
		try {
			await deleteDoc(doc(db, 'favorites', `${user.uid}_watchlater_${fileId}`));
		} catch (err) {
			console.error('Failed to remove from watch later:', err);
		}
	};

	return { loading, error, files, removeFromWatchLater };
};
