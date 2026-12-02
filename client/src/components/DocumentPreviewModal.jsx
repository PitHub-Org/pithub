import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function DocumentPreviewModal({ file, onClose }) {
	const { theme } = useTheme();
	const { user } = useAuth();
	const [description, setDescription] = useState('');
	const [isEditing, setIsEditing] = useState(false);
	const [draft, setDraft] = useState('');
	const [saving, setSaving] = useState(false);
	const [saveError, setSaveError] = useState('');

	useEffect(() => {
		setDescription(file?.description || '');
		setIsEditing(false);
		setSaveError('');
	}, [file?.id, file?.description]);

	const canEdit = !!user?.uid && file?.ownerId === user.uid;

	const handleSaveDescription = async () => {
		if (!file?.id) return;
		setSaving(true);
		setSaveError('');
		try {
			const trimmed = draft.trim();
			await updateDoc(doc(db, 'files', file.id), { description: trimmed });
			setDescription(trimmed);
			setIsEditing(false);
		} catch (err) {
			console.error('Failed to save description:', err);
			setSaveError('Could not save the description. Please try again.');
		} finally {
			setSaving(false);
		}
	};

	if (!file) return null;

	const handleDownloadClick = async () => {
		if (!file?.id) return;
		try {
			await updateDoc(doc(db, 'files', file.id), { downloads: increment(1) });
		} catch (err) {
			console.error('Failed to update download count:', err);
		}
	};

	return (
		<div 
			style={{
				position: 'fixed',
				top: 0,
				left: 0,
				width: '100vw',
				height: '100vh',
				backgroundColor: 'rgba(0, 0, 0, 0.65)',
				backdropFilter: 'blur(8px)',
				WebkitBackdropFilter: 'blur(8px)',
				zIndex: 9999,
				display: 'flex',
				flexDirection: 'column',
				padding: '20px',
				boxSizing: 'border-box'
			}}
			onClick={onClose}
		>
			<div 
				style={{
					backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
					borderRadius: '12px',
					width: '100%',
					height: '100%',
					display: 'flex',
					flexDirection: 'column',
					overflow: 'hidden',
					boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
				}}
				onClick={(e) => e.stopPropagation()}
			>
				{/* Modal Header */}
				<div 
					style={{
						padding: '14px 20px',
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						borderBottom: `1px solid ${theme === 'dark' ? '#333' : '#e5e7eb'}`,
						backgroundColor: theme === 'dark' ? '#2a2a2a' : '#f9fafb'
					}}
				>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
						<span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: theme === 'dark' ? '#f3f4f6' : '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
							{file.name}
						</span>
					</div>
					<div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
						<a
							href={file.url}
							download={file.name}
							target="_blank"
							rel="noreferrer"
							onClick={handleDownloadClick}
							style={{
								color: 'var(--brand-color)',
								fontSize: '0.85rem',
								fontWeight: '600',
								textDecoration: 'none'
							}}
						>
							Download
						</a>
						<a
							href={file.url}
							target="_blank"
							rel="noreferrer"
							style={{
								color: 'var(--brand-color)',
								fontSize: '0.85rem',
								fontWeight: '600',
								textDecoration: 'none'
							}}
						>
							Open in new tab
						</a>
						<button
							onClick={onClose}
							style={{
								background: 'none',
								border: 'none',
								fontSize: '1.4rem',
								fontWeight: 'bold',
								color: theme === 'dark' ? '#9ca3af' : '#6b7280',
								cursor: 'pointer',
								lineHeight: '1px',
								padding: '4px 8px'
							}}
							title="Close Preview"
						>
						x
						</button>
					</div>
				</div>

				{/* Modal Body - Scrollable Preview */}
				<div
					style={{
						flex: 1,
						minHeight: 0,
						backgroundColor: theme === 'dark' ? '#111827' : '#f3f4f6',
						position: 'relative',
						overflow: 'auto',
						WebkitOverflowScrolling: 'touch'
					}}
				>
					{file.type?.startsWith('video/') ? (
						<div
							style={{
								width: '100%',
								height: '100%',
								minHeight: '300px',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								backgroundColor: '#000'
							}}
						>
							<video
								src={file.url}
								controls
								autoPlay
								style={{
									maxWidth: '100%',
									maxHeight: '100%'
								}}
							/>
						</div>
					) : file.type === 'application/pdf' ? (
						<iframe
							src={file.url}
							title={file.name}
							style={{
								display: 'block',
								width: '100%',
								height: '100%',
								minHeight: '100%',
								border: 'none'
							}}
						/>
					) : file.type?.startsWith('image/') ? (
						<div
							style={{
								width: '100%',
								minHeight: '100%',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								padding: '20px',
								boxSizing: 'border-box'
							}}
						>
							<img
								src={file.url}
								alt={file.name}
								style={{
									display: 'block',
									maxWidth: '100%',
									height: 'auto',
									objectFit: 'contain',
									borderRadius: '4px'
								}}
							/>
						</div>
					) : (
						<iframe
							src={`https://docs.google.com/gview?url=${encodeURIComponent(file.url)}&embedded=true`}
							title={file.name}
							style={{
								display: 'block',
								width: '100%',
								height: '100%',
								minHeight: '100%',
								border: 'none'
							}}
						/>
					)}
				</div>
				
				{/* Modal Description */}
				<div
					style={{
						padding: '14px 20px',
						borderTop: `1px solid ${theme === 'dark' ? '#333' : '#e5e7eb'}`,
						backgroundColor: theme === 'dark' ? '#2a2a2a' : '#f9fafb',
						color: theme === 'dark' ? '#f3f4f6' : '#111827'
					}}
				>
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
						<strong>Description:</strong>
						{canEdit && !isEditing && (
							<button
								onClick={() => { setDraft(description); setIsEditing(true); }}
								style={{ padding: '3px 10px', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid var(--brand-color)', color: 'var(--brand-color)', backgroundColor: 'transparent', cursor: 'pointer' }}
							>
								{description ? 'Edit' : 'Add description'}
							</button>
						)}
					</div>
					{isEditing ? (
						<>
							<textarea
								value={draft}
								onChange={(e) => setDraft(e.target.value)}
								maxLength={500}
								rows={3}
								placeholder="Describe this file..."
								style={{ width: '100%', boxSizing: 'border-box', padding: '8px', borderRadius: '6px', border: `1px solid ${theme === 'dark' ? '#4b5563' : '#d1d5db'}`, backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff', color: 'inherit', resize: 'vertical', fontFamily: 'inherit' }}
							/>
							{saveError && <p style={{ color: '#ff4d4d', fontSize: '0.8rem', margin: '6px 0 0 0' }}>{saveError}</p>}
							<div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
								<span style={{ fontSize: '0.75rem', opacity: 0.6 }}>{draft.length}/500</span>
								<button
									onClick={() => setIsEditing(false)}
									disabled={saving}
									style={{ padding: '5px 12px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', color: 'inherit', cursor: saving ? 'not-allowed' : 'pointer' }}
								>
									Cancel
								</button>
								<button
									onClick={handleSaveDescription}
									disabled={saving}
									style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', backgroundColor: 'var(--brand-color)', color: 'white', fontWeight: 'bold', cursor: saving ? 'not-allowed' : 'pointer' }}
								>
									{saving ? 'Saving...' : 'Save'}
								</button>
							</div>
						</>
					) : (
						<div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', opacity: description ? 1 : 0.6 }}>
							{description || 'No description yet.'}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
