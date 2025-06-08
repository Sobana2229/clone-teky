const route = require("express").Router();
const ControllerTdPayroll = require("../../controllers/tdPayroll");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../../../public"));
  },
  filename: function (req, file, cb) {
    cb(null, "template-thumbnail.jpg");
  },
});

const upload = multer({ storage });

route.put(
  "/upload-template-setting",
  upload.single("thumbnail"),
  ControllerTdPayroll.uploadTamplatesImgSettings
);

route.get("/template-thumbnail", (req, res) => {
  res.json({
    filePath: "/template-thumbnail.jpg",
  });
});

route.get("/available-detail-tamplate", ControllerTdPayroll.availableDetailTamplate);
route.put("/available-detail-tamplate", ControllerTdPayroll.createAvailableDetailTamplate);

module.exports = route;