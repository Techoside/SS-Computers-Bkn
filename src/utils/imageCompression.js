/**
 * Image Compression Utility
 * Compresses images to reduce file size while maintaining quality
 * All images are forced to compress to under the target size for consistency
 */

/**
 * Compresses an image file to be under the target size (default 250KB)
 * Forces compression on ALL images to ensure consistent quality and file sizes
 * @param {File} file - The image file to compress
 * @param {number} maxSizeKB - Maximum file size in KB (default: 250)
 * @param {number} maxUploadSizeMB - Maximum upload size in MB (default: 4)
 * @param {number} quality - Initial quality (0-1, default: 0.9)
 * @returns {Promise<File>} - Compressed image file
 * @throws {Error} - If file is too large or compression fails
 */
export const compressImage = async (
  file,
  maxSizeKB = 500,
  maxUploadSizeMB = 2,
  quality = 0.9
) => {
  // Check if file exceeds maximum upload size
  const fileSizeMB = file.size / (1024 * 1024);
  if (fileSizeMB > maxUploadSizeMB) {
    throw new Error(
      `Image size (${fileSizeMB.toFixed(
        2
      )}MB) exceeds maximum allowed size of ${maxUploadSizeMB}MB. Please choose a smaller image.`
    );
  }

  // Always compress all images to ensure they meet the target size
  // This ensures consistent quality and file sizes across all product images

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Calculate new dimensions (maintain aspect ratio)
        let width = img.width;
        let height = img.height;

        // Start with original dimensions
        canvas.width = width;
        canvas.height = height;

        // Draw image on canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Function to compress with specific quality
        const tryCompress = (currentQuality) => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("Canvas to Blob conversion failed"));
                return;
              }

              const compressedSizeKB = blob.size / 1024;

              // If still too large and quality can be reduced further
              if (compressedSizeKB > maxSizeKB && currentQuality > 0.1) {
                // Reduce quality by 10% and try again
                tryCompress(currentQuality - 0.1);
              }
              // If still too large, try reducing dimensions (no minimum limit)
              else if (
                compressedSizeKB > maxSizeKB &&
                width > 200 &&
                height > 200
              ) {
                width = Math.floor(width * 0.85);
                height = Math.floor(height * 0.85);
                canvas.width = width;
                canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);
                tryCompress(0.8); // Use moderate quality and try again
              }
              // If dimensions are at minimum but still too large, reduce quality to minimum
              else if (compressedSizeKB > maxSizeKB && currentQuality > 0.05) {
                tryCompress(0.05); // Force lowest quality
              }
              // Success - create File object
              else {
                const compressedFile = new File([blob], file.name, {
                  type: file.type,
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              }
            },
            file.type,
            currentQuality
          );
        };

        // Start compression
        tryCompress(quality);
      };

      img.onerror = () => {
        reject(new Error("Image loading failed. Please try another image."));
      };

      img.src = e.target.result;
    };

    reader.onerror = () => {
      reject(new Error("File reading failed. Please try again."));
    };

    reader.readAsDataURL(file);
  });
};

/**
 * Formats file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted size string
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};
