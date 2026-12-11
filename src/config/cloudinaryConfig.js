const { v2: cloudinary } = require("cloudinary");
const serverConfig = require("./serverConfig");

function isCloudinaryConfigured() {
  return Boolean(
    serverConfig.CLOUDINARY_CLOUD_NAME &&
      serverConfig.CLOUDINARY_API_KEY &&
      serverConfig.CLOUDINARY_API_SECRET,
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: serverConfig.CLOUDINARY_CLOUD_NAME,
    api_key: serverConfig.CLOUDINARY_API_KEY,
    api_secret: serverConfig.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
};
