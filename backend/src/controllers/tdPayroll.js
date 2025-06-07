require("dotenv").config();

class ControllerTdPayroll {
  static async uploadTamplatesImgSettings(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      return res.status(200).json({
        message: "Thumbnail uploaded successfully",
        filePath: "/template-thumbnail.jpg",
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ControllerTdPayroll;