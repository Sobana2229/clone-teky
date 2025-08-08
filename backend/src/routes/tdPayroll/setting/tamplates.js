const route = require("express").Router();
const multer = require("multer");
const path = require("path");
const ControllerSettingTamplates = require("../../../controllers/tamplates");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../../../../public"));
  },
  filename: function (req, file, cb) {
    cb(null, "template-thumbnail.jpg");
  },
});

const upload = multer({ storage });

route.put(
  "/upload-template-setting",
  upload.single("thumbnail"),
  ControllerSettingTamplates.uploadTamplatesImgSettings
);

route.get("/template-thumbnail", (req, res) => {
  res.json({
    filePath: "/template-thumbnail.jpg",
  });
});

route.get("/available-detail-tamplate", ControllerSettingTamplates.availableDetailTamplate);
route.put("/available-detail-tamplate", ControllerSettingTamplates.createAvailableDetailTamplate);

module.exports = route;