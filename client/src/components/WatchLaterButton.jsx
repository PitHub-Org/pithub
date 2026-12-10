import React from 'react';
import { useWatchLater } from '../hooks/useWatchLater';

// Usage: <WatchLaterButton fileId={file.id} />
const WatchLaterButton = ({ fileId, size = '1.1rem' }) => {
	const { isSaved, toggleWatchLater, loading } = useWatchLater(fileId);

	const handleClick = (e) => {
		e.stopPropagation();
		e.preventDefault();
		if (!loading) toggleWatchLater();
	};

	return (
		<button
			onClick={handleClick}
			disabled={loading}
			title={isSaved ? 'Remove from Watch Later' : 'Watch Later'}
			style={{
				background: 'none',
				border: 'none',
				cursor: loading ? 'not-allowed' : 'pointer',
				fontSize: size,
				lineHeight: 1,
				padding: '4px',
				opacity: isSaved ? 1 : 0.5,
			}}
		>
			🕒
		</button>
	);
};

export default WatchLaterButton;
