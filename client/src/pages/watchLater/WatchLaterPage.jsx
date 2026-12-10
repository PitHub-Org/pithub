import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWatchLaterPage } from '../../hooks/useWatchLaterPage';
import WatchLaterButton from '../../components/WatchLaterButton';
import FavoriteButton from '../../components/FavoriteButton';
import DocumentPreviewModal from '../../components/DocumentPreviewModal';
import ReportButton from '../../components/ReportButton';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../lib/firebase';

const WatchLaterPage = () => {
	const { loading, error, files, removeFromWatchLater } = useWatchLaterPage();
	const [previewFile, setPreviewFile] = useState(null);

	// Opening a file counts as a view and removes it from the list
	const handleOpenPreview = async (file) => {
		try {
			await updateDoc(doc(db, 'files', file.id), { views: increment(1) });
		} catch (err) {
			console.error('Failed to update view count:', err);
		}
		setPreviewFile(file);
		removeFromWatchLater(file.id);
	};

	if (loading) return <div className="container status">Loading Watch Later...</div>;
	if (error) return <div className="container status" style={{ color: 'red' }}>Error: {error}</div>;

	return (
		<div className="container">
			<h1 style={{ color: 'var(--brand-color)', marginBottom: '30px' }}>Watch Later</h1>
			<p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
				Files you saved for later. They are removed from this list once you open them.
			</p>

			{files.length > 0 ? (
				<ul className="file-list">
					{files.map(file => (
						<li key={file.id} className="file-item">
							<div className="file-info" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
								<div
									onClick={() => handleOpenPreview(file)}
									title="Click thumbnail to preview document"
									style={{ cursor: 'pointer', flexShrink: 0, borderRadius: '4px', overflow: 'hidden' }}
								>
									{file.thumbnailUrl ? (
										<img src={file.thumbnailUrl} alt="thumb" style={{ width: '80px', height: '45px', objectFit: 'cover', display: 'block', border: '1px solid #ddd' }} />
									) : (
										<div className="thumbnail-placeholder" style={{ width: '80px', height: '45px' }}>
											{file.type?.startsWith('video/') ? 'VIDEO' : 'DOC'}
										</div>
									)}
								</div>
								<div style={{ display: 'flex', flexDirection: 'column' }}>
									<div className="file-link" style={{ cursor: 'pointer' }} onClick={() => handleOpenPreview(file)}>
										{file.name}
									</div>
									<span style={{ fontSize: '0.75rem', color: '#777' }}>
										{file.ownerId ? (
											<Link to={`/profile/${file.ownerId}`} style={{ color: 'inherit', textDecoration: 'underline' }}>
												{file.ownerName || 'Anonymous'}
											</Link>
										) : (
											file.ownerName || 'Anonymous'
										)}
										{' in '}
										{file.classId ? (
											<Link to={`/class/${file.classId}`} style={{ color: 'var(--link-color)', textDecoration: 'underline', fontWeight: '500' }}>
												{file.className || 'General'}
											</Link>
										) : (
											file.className || 'General'
										)}
										{` · ${file.views ?? 0} views`}
									</span>
								</div>
							</div>
							<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
								<WatchLaterButton fileId={file.id} />
								<FavoriteButton entityType="upload" entityId={file.id} />
								<ReportButton file={file} />
							</div>
						</li>
					))}
				</ul>
			) : (
				<p className="status" style={{ textAlign: 'left', paddingLeft: 0 }}>No videos or documents saved.</p>
			)}

			<DocumentPreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
		</div>
	);
};

export default WatchLaterPage;
