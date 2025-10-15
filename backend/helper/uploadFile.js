const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

function uploadHelper(subFolder = "common", mainFolder = "uploads", customFilename = null, useEmployeeFolder = false, useRecordFolder = false, useFolderUuid = false) {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      let uploadPath;
      
      // Document folder berdasarkan UUID dari route params
      if (useFolderUuid && req.params?.uuid) {
        uploadPath = path.join(
          __dirname,
          "../public",
          mainFolder,
          "document",
          req.params.uuid
        );
      } 
      else if (useRecordFolder && req.auth?.uuid) {
        const tempFolderName = req.tempFolderName || Date.now().toString();
        req.tempFolderName = tempFolderName;
        
        uploadPath = path.join(
          __dirname,
          "../public",
          mainFolder,
          "temp",
          tempFolderName
        );
      } 
      else if (useEmployeeFolder && req.auth?.uuid) {
        uploadPath = path.join(
          __dirname,
          "../public",
          mainFolder,
          subFolder,
          req.auth.uuid
        );
      } 
      else {
        const orgUuid = req.auth?.organizationsUuid || "global";
        uploadPath = path.join(
          __dirname,
          "../public",
          mainFolder,
          orgUuid,
          subFolder
        );
      }

      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }

      if (customFilename && !useEmployeeFolder && !useRecordFolder && !useFolderUuid) {
        const orgUuid = req.auth?.organizationsUuid || "global";
        if (orgUuid !== "global") {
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
      }

      cb(null, uploadPath);
    },

    filename: function (req, file, cb) {
      if (customFilename && !useEmployeeFolder && !useRecordFolder && !useFolderUuid) {
        const ext = path.extname(file.originalname);
        cb(null, customFilename + ext);
      } else {
        const ext = path.extname(file.originalname);
        const filename = uuidv4() + ext;
        cb(null, filename);
      }
    },
  });

  return multer({ 
    storage,
    limits: { 
      fileSize: 10 * 1024 * 1024
    },
    fileFilter: function (req, file, cb) {
      if (file.mimetype.startsWith('image/') || 
          file.mimetype === 'application/pdf' ||
          file.mimetype.includes('document') ||
          file.mimetype.includes('spreadsheet') ||
          file.mimetype.includes('text')) {
        cb(null, true);
      } else {
        cb(new Error('Only images, PDF, and document files are allowed!'));
      }
    }
  });
}

module.exports = uploadHelper;
