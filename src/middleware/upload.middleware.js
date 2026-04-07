const multer = require("multer");
const multerS3 = require("multer-s3");
const s3 = require("../config/s3");

const fileFilter = (req, file, cb) => {
  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/quicktime"
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only images (jpg, png, webp) and videos (mp4, mov) are allowed"), false);
  }
};

const upload = multer({
  fileFilter,
  storage: multerS3({
    s3,
    bucket: process.env.AWS_BUCKET,
    
    metadata: (req, file, cb) => cb(null, { fieldName: file.fieldname }),
    key: (req, file, cb) => {
      const folder = file.mimetype.startsWith("video") ? "videos" : "images";
      cb(null, `${folder}/${Date.now()}_${file.originalname}`);
    }
  })
});

module.exports = upload;