const { cloudinary, isCloudinaryConfigured } = require("../config/cloudinaryConfig");
const serverConfig = require("../config/serverConfig");

/**
 * Uploads an in-memory image buffer to Cloudinary using upload_stream.
 * @param {Buffer} buffer
 * @param {{ folder?: string, publicId?: string }} [options]
 * @returns {Promise<{ url: string, publicId: string }>}
 */
function uploadImageBuffer(buffer, { folder = serverConfig.CLOUDINARY_FOLDER, publicId } = {}) {
  if (!isCloudinaryConfigured()) {
    return Promise.reject({
      reason: "Cloudinary is not configured in environment variables",
      statusCode: 500,
    });
  }

  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder,
      resource_type: "image",
      ...(publicId ? { public_id: publicId } : {}),
    };

    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error || !result) {
        return reject({
          reason: (error && error.message) || "Failed to upload image to Cloudinary",
          statusCode: 502,
        });
      }

      return resolve({
        url: result.secure_url,
        publicId: result.public_id,
      });
    });

    stream.end(buffer);
  });
}

/**
 * Deletes an image from Cloudinary by its publicId (best-effort cleanup).
 * @param {string} publicId
 * @returns {Promise<void>}
 */
async function deleteImageByPublicId(publicId) {
  if (!publicId || !isCloudinaryConfigured()) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (error) {
    console.warn("Cloudinary image cleanup failed:", error.message);
  }
}

module.exports = {
  uploadImageBuffer,
  deleteImageByPublicId,
};
