/**
 * Cloudinary Media Management Module
 */
import { showToast } from './utils.js';

const CLOUDINARY_CONFIG = {
    cloudName: 'dtwldlif8', // TODO: Update with actual Cloud Name
    uploadPreset: 'Todos-App'
};

/**
 * Open the Cloudinary Upload Widget
 * @param {Function} callback - Returns the result URL and metadata
 */
export function initCloudinaryWidget(callback) {
    if (!window.cloudinary) {
        showToast("Cloudinary library not loaded", "error");
        return;
    }

    const myWidget = window.cloudinary.createUploadWidget({
        cloudName: CLOUDINARY_CONFIG.cloudName,
        uploadPreset: CLOUDINARY_CONFIG.uploadPreset,
        folder: 'clinic-saas/patients',
        sources: ['local', 'camera'],
        multiple: false,
        cropping: true,
        showSkipCropButton: false,
        clientAllowedFormats: ['jpg', 'png', 'jpeg', 'pdf'],
        maxFileSize: 10000000 // 10MB
    }, (error, result) => {
        if (!error && result && result.event === "success") {
            showToast("File uploaded successfully", "success");
            callback({
                secure_url: result.info.secure_url,
                public_id: result.info.public_id,
                format: result.info.format
            });
        } else if (error) {
            console.error("Upload error:", error);
            showToast("Upload failed", "error");
        }
    });

    myWidget.open();
}