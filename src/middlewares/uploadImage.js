const multer = require("multer");
const { sendError } = require("../utils/httpResponse");

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const storage = multer.memoryStorage();

function imageFileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb({
      statusCode: 400,
      reason: "Invalid image format. Allowed types: JPEG, PNG, WEBP, AVIF",
    });
  }
  return cb(null, true);
}

const multerUpload = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
  fileFilter: imageFileFilter,
});

/**
 * Creates an Express middleware that parses an optional single image upload
 * when Content-Type is multipart/form-data, and passes through JSON requests.
 * @param {string} [fieldName]
 */
function uploadSingleImage(fieldName = "image") {
  return function uploadSingleImageMiddleware(req, res, next) {
    if (!req.is("multipart/form-data")) {
      return next();
    }

    return multerUpload.single(fieldName)(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          const reason =
            err.code === "LIMIT_FILE_SIZE"
              ? "Image file size must not exceed 5MB"
              : err.code === "LIMIT_UNEXPECTED_FILE"
                ? `Unexpected file field. Use '${fieldName}' as the field name`
                : err.message;
          return sendError(res, { statusCode: 400, reason });
        }

        return sendError(res, {
          statusCode: err.statusCode || 400,
          reason: err.reason || err.message || "Invalid image upload",
        });
      }

      return next();
    });
  };
}

module.exports = {
  uploadSingleImage,
  MAX_IMAGE_SIZE_BYTES,
};
