
import React, { useState } from 'react';
import { openDrivePicker, listFolderImages } from './googlePicker';

const GOOGLE_PICKER_CLIENT_ID = import.meta.env.VITE_GOOGLE_PICKER_CLIENT_ID;
const GOOGLE_PICKER_API_KEY = import.meta.env.VITE_GOOGLE_PICKER_API_KEY;
const API_BASE_URL_ENV = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const StudentPhotoUpload = ({ eventId, studentId, onUploaded }) => {
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [msg, setMsg] = useState('');
    const [progress, setProgress] = useState(0); // 0-100
    const [progressMsg, setProgressMsg] = useState('');
    // Google Picker script is loaded in index.html

    const handleFileChange = (e) => {
        setFiles(Array.from(e.target.files));
    };

    const handleUpload = async (e) => {
        e && e.preventDefault();
        if (!files || !Array.isArray(files) || files.length === 0) {
            setMsg('Please select files');
            return;
        }
        setUploading(true);
        setMsg('');
        setProgress(0);
        setProgressMsg('');
        const formData = new FormData();
        formData.append("student_id", String(studentId));
        for (let i = 0; i < files.length; i++) {
            formData.append("files", files[i]);
        }
        try {
            await new Promise((resolve, reject) => {
                const xhr = new window.XMLHttpRequest();
                xhr.open('POST', `${API_BASE_URL_ENV}/events/${eventId}/upload`);
                xhr.upload.onprogress = function (e) {
                    if (e.lengthComputable) {
                        const percent = Math.round((e.loaded / e.total) * 100);
                        setProgress(percent);
                        setProgressMsg(`Uploading: ${percent}%`);
                    }
                };
                xhr.onload = function () {
                    let data = {};
                    try { data = JSON.parse(xhr.responseText); } catch {
                        // Ignore JSON parse error, leave data as empty object
                    }
                    if (xhr.status >= 200 && xhr.status < 300) {
                        setMsg('Upload successful! Waiting for approval.');
                        setFiles([]);
                        setProgress(100);
                        setProgressMsg('Upload complete!');
                        if (onUploaded) onUploaded();
                        resolve();
                    } else {
                        setMsg(
                            data.message ||
                            (Array.isArray(data.detail) && data.detail[0]?.msg) ||
                            'Upload failed'
                        );
                        setProgress(0);
                        setProgressMsg('');
                        reject();
                    }
                };
                xhr.onerror = function () {
                    setMsg('Server error');
                    setProgress(0);
                    setProgressMsg('');
                    reject();
                };
                xhr.send(formData);
            });
        } catch {
            // Error already handled above
        } finally {
            setUploading(false);
        }
    };

    // Google Drive Picker flow
    const handleGoogleDrive = () => {
        window.google.accounts.oauth2.initTokenClient({
            client_id: GOOGLE_PICKER_CLIENT_ID,
            scope: 'https://www.googleapis.com/auth/drive.readonly',
            callback: async (tokenResponse) => {
                openDrivePicker(
                    tokenResponse.access_token,
                    GOOGLE_PICKER_API_KEY,
                    GOOGLE_PICKER_CLIENT_ID,
                    async (docs) => {
                        let driveFiles = [];
                        let totalImages = 0;
                        let processedImages = 0;
                        setProgress(0);
                        setProgressMsg('');
                        for (const doc of docs) {
                            if (doc.mimeType === 'application/vnd.google-apps.folder') {
                                const images = await listFolderImages(doc.id, tokenResponse.access_token);
                                totalImages += images.length;
                                if (images.length === 0) {
                                    setMsg('No images found in folder.');
                                }
                                for (let i = 0; i < images.length; i++) {
                                    const img = images[i];
                                    try {
                                        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${img.id}?alt=media`, {
                                            headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                                        });
                                        const blob = await res.blob();
                                        const uploadFile = new File([blob], img.name, { type: blob.type });
                                        driveFiles.push(uploadFile);
                                    } catch {
                                        setMsg(`Failed to fetch image ${img.name} from Google Drive.`);
                                    }
                                    processedImages++;
                                    const percent = totalImages ? Math.round((processedImages / totalImages) * 100) : 0;
                                    setProgress(percent);
                                    setProgressMsg(`Fetched ${processedImages} / ${totalImages} images from Google Drive`);
                                }
                            } else if (doc.mimeType.startsWith('image/')) {
                                totalImages++;
                                try {
                                    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${doc.id}?alt=media`, {
                                        headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                                    });
                                    const blob = await res.blob();
                                    const uploadFile = new File([blob], doc.name, { type: blob.type });
                                    driveFiles.push(uploadFile);
                                } catch {
                                    setMsg(`Failed to fetch image ${doc.name} from Google Drive.`);
                                }
                                processedImages++;
                                const percent = totalImages ? Math.round((processedImages / totalImages) * 100) : 0;
                                setProgress(percent);
                                setProgressMsg(`Fetched ${processedImages} / ${totalImages} images from Google Drive`);
                            }
                        }
                        if (driveFiles.length) {
                            setFiles(driveFiles);
                            setMsg(`${driveFiles.length} images ready. Click 'Upload Photo' to upload.`);
                            setProgress(100);
                            setProgressMsg('All images fetched from Google Drive.');
                        } else {
                            setProgress(0);
                            setProgressMsg('');
                        }
                    }
                );
            },
        }).requestAccessToken();
    };

    return (
        <form onSubmit={handleUpload} className="space-y-4">
            <input type="file" accept="image/*" multiple onChange={handleFileChange} />
            <button type="submit" disabled={uploading} className="bg-indigo-600 px-6 py-2 rounded-xl font-bold text-white disabled:opacity-50">
                {uploading ? 'Uploading...' : 'Upload Photo'}
            </button>
            <button type="button" onClick={handleGoogleDrive} className="bg-green-600 px-6 py-2 rounded-xl font-bold text-white ml-4">
                Upload from Google Drive
            </button>
            {progress > 0 && (
                <div className="w-full bg-gray-800 rounded h-3 mt-2 overflow-hidden">
                    <div
                        className="bg-indigo-500 h-3 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            )}
            {progressMsg && <div className="text-xs text-indigo-300 font-bold mt-1">{progressMsg}</div>}
            {msg && <div className="text-sm text-indigo-400 font-bold">{msg}</div>}
        </form>
    );
};

export default StudentPhotoUpload;
