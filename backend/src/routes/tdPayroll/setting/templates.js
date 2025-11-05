const route = require("express").Router();
const multer = require("multer");
const path = require("path");
const ControllerSettingTamplates = require("../../../controllers/templates");
const MiddlewareAuth = require("../../../middlewares/auth");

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
  MiddlewareAuth.casl("Salary Templates", "Full Access"),
  upload.single("thumbnail"),
  ControllerSettingTamplates.uploadTamplatesImgSettings
);

route.get("/template-thumbnail", MiddlewareAuth.casl("Salary Templates", "Full Access"), (req, res) => {
  res.json({
    filePath: "/template-thumbnail.jpg",
  });
});

route.get("/available-detail-template", MiddlewareAuth.casl("Salary Templates", "Full Access"), ControllerSettingTamplates.availableDetailTamplate);
route.put("/available-detail-template", MiddlewareAuth.casl("Salary Templates", "Full Access"), ControllerSettingTamplates.createAvailableDetailTamplate);

module.exports = route;