import React from 'react';
import VideoList from '../../components/VideoList';
import ConfirmationModal from '../../components/ConfirmationModal';
import UploadProgressModal from '../../components/UploadProgressModal';
import SuspendedModal from '../../components/SuspendedModal';
import { useClasslessUpload } from '../../hooks/useClasslessUpload';
import '../../styles/style.css';

const UploadsPage = () => {
	const {
		fileInputRef,
		uploading,
		uploadProgress,
		uploadingName,
		uploadError,
		setUploadError,
		suspendedAction,
		setSuspendedAction,
		showUploadSuccess,
		setShowUploadSuccess,
		lastUploadedFile,
		confirmDelete,
		setConfirmDelete,
		canDeleteFiles,
		handleDeleteFile,
		handleAddClick,
		handleFileChange,
		handleCancelUpload
	} = useClasslessUpload();
	return (
		<div className="home-wrapper">
			<div className="container">
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<h1>Your Uploads</h1>
					<button className="add-content-btn" onClick={handleAddClick} disabled={uploading}>
						{uploading ? `Uploading ${uploadProgress}%` : '+ Upload Video'}
					</button>
				</div>
				<input
					type="file"
					ref={fileInputRef}
					style={{ display: 'none' }}
					accept="video/*,.mp4,.mov,.webm,.avi,.mkv,.flv"
					onChange={handleFileChange}
				/>
				<p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
					Showing all personal file and video uploads across your account regardless of class.
				</p>
				<VideoList 
				userOnly={true} 
				showVisibilityBadge={true} s
				howClassLink={true} 
				showSort={true} 
				canDeleteFiles={canDeleteFiles} 
				onDeleteFile={(file) => setConfirmDelete(file)} 
				/>
				
				<UploadProgressModal
					isOpen={uploading}
					progress={uploadProgress}
					fileName={uploadingName}
					onCancel={handleCancelUpload}
				/>
				<ConfirmationModal
					isOpen={showUploadSuccess}
					title="Upload Complete"
					message={<>Your video <strong>{lastUploadedFile}</strong> was uploaded and is public.</>}
					confirmText="Done"
					onConfirm={() => setShowUploadSuccess(false)}
					onCancel={() => setShowUploadSuccess(false)}
				/>
				<ConfirmationModal
					isOpen={!!uploadError}
					title="Upload Error"
					message={<>{uploadError}</>}
					confirmText="OK"
					cancelText="Close"
					onConfirm={() => setUploadError(null)}
					onCancel={() => setUploadError(null)}
				/>
				<ConfirmationModal
					isOpen={!!confirmDelete}
					title="Delete File?"
					message={`Are you sure you want to delete ${confirmDelete?.name}?`}
					confirmText="Delete File"
					onConfirm={() => {
						handleDeleteFile(confirmDelete);
						setConfirmDelete(null);
					}}
					onCancel={() => setConfirmDelete(null)}
				/>
				<SuspendedModal
					isOpen={!!suspendedAction}
					onConfirm={() => setSuspendedAction(false)}
				/>
			</div>
		</div>
	);
};

export default UploadsPage;
