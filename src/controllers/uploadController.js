const { Readable } = require("stream");
const { cloudinary } = require("../config/cloudinary");
const { asyncHandler } = require("../utils/asyncHandler");

function uploadToCloudinary(file, folder) {
  const options = {
    folder,
    resource_type: "auto",
    timeout: 120000,
  };

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) {
        const message = err?.error?.message || err?.message || "Upload failed";
        const wrapped = new Error(
          message === "Request Timeout"
            ? "Cloudinary timed out. Try a smaller PNG or JPG logo."
            : message
        );
        wrapped.status = message.includes("Timeout") ? 504 : 400;
        reject(wrapped);
        return;
      }
      resolve(result);
    });

    Readable.from(file.buffer).pipe(stream);
  });
}

const uploadPoster = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Poster image is required" });
  }
  const result = await uploadToCloudinary(req.file, "trackfights/posters");
  res.json({ url: result.secure_url });
});

const uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Logo image is required" });
  }
  const result = await uploadToCloudinary(req.file, "trackfights/logos");
  res.json({ url: result.secure_url });
});

const uploadPlayer = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Player image is required" });
  }
  const result = await uploadToCloudinary(req.file, "trackfights/players");
  res.json({ url: result.secure_url });
});

const uploadFlag = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Flag image is required" });
  }
  const result = await uploadToCloudinary(req.file, "trackfights/flags");
  res.json({ url: result.secure_url });
});

module.exports = { uploadPoster, uploadLogo, uploadPlayer, uploadFlag };
