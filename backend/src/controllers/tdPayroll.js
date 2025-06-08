require("dotenv").config();
const { PayslipTemplateDetail } = require('../database/models');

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

  static async availableDetailTamplate(req, res, next) {
    try {
      const {name} = req.query;
      const data = await PayslipTemplateDetail.findOne({
          where: {
            name
          }
      });
      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  }

  static async createAvailableDetailTamplate(req, res, next) {
    try {
      const { name, setAvailableDetail, logo_scale } = req.body;
      const attributes = PayslipTemplateDetail.rawAttributes;
      const booleanFields = Object.entries(attributes)
        .filter(([key, val]) => val.type.key === "BOOLEAN")
        .map(([key]) => key);
  
      const resultData = {};
      booleanFields.forEach(field => {
        resultData[field] = false;
      });
  
      const labelToField = Object.fromEntries(
        booleanFields.map(field => {
          const label = field
            .split("_")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
          return [label.toLowerCase(), field];
        })
      );
  
      setAvailableDetail.forEach(label => {
        const key = labelToField[label.toLowerCase()];
        if (key) {
          resultData[key] = true;
        }
      });

      resultData.logo_scale = JSON.stringify(logo_scale)
      const data = await PayslipTemplateDetail.findOne({ where: { name } });
      if (data) {
        await PayslipTemplateDetail.update(resultData, { where: { name } });
      } else {
        await PayslipTemplateDetail.create({ name, ...resultData });
      }
  
      return res.status(200).json({ message: "Saved successfully" });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ControllerTdPayroll;