const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

function uploadHelper(subFolder = "common", mainFolder = "uploads", customFilename = null) {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const orgUuid = req.auth?.organizationsUuid || "global";
      const uploadPath = path.join(
        __dirname,
        "../public",
        mainFolder,
        orgUuid,
        subFolder
      );

      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }

      if (customFilename && orgUuid !== "global") {
        try {
          const files = fs.readdirSync(uploadPath);
          const oldFiles = files.filter(file => file.startsWith(customFilename + '.'));
          
          oldFiles.forEach(file => {
            const filePath = path.join(uploadPath, file);
            fs.unlinkSync(filePath);
            console.log(`Deleted old file: ${file}`);
          });
        } catch (err) {
          console.error('Error cleaning old files:', err);
        }
      }

      cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
      if (customFilename) {
        const ext = path.extname(file.originalname);
        cb(null, customFilename + ext);
      } else {
        const ext = path.extname(file.originalname);
        cb(null, uuidv4() + ext);
      }
    },
  });

  return multer({ storage });
}

module.exports = uploadHelper;