const express = require("express");
const multer = require("multer");
const { requireAdmin } = require("../middleware/auth");
const { uploadPoster, uploadLogo, uploadPlayer, uploadFlag } = require("../controllers/uploadController");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isImage = file.mimetype.startsWith("image/");
    const isSvg = file.mimetype === "image/svg+xml" || /\.svg$/i.test(file.originalname);
    if (!isImage && !isSvg) {
      cb(new Error("Only image files are allowed"));
      return;
    }
    cb(null, true);
  },
});

const router = express.Router();

router.post("/poster", requireAdmin, upload.single("poster"), uploadPoster);
router.post("/logo", requireAdmin, upload.single("logo"), uploadLogo);
router.post("/player", requireAdmin, upload.single("player"), uploadPlayer);
router.post("/flag", requireAdmin, upload.single("flag"), uploadFlag);

module.exports = router;
