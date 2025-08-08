require("dotenv").config();
const { PayslipTemplateDetail } = require('../database/models');

class ServiceSettingTamplates {
  static async uploadTamplatesImgSettings(file) {
    try {
      if (!file) {
        return { message: "No file uploaded" };
      }

      return {
        message: "Thumbnail uploaded successfully",
        filePath: "/template-thumbnail.jpg",
      };
    } catch (error) {
      throw error;
    }
  }

  static async availableDetailTamplate(name) {
    try {
      const data = await PayslipTemplateDetail.findOne({
          where: {
            name
          }
      });
      return data
    } catch (error) {
      throw error;
    }
  }

  static async createAvailableDetailTamplate(name, setAvailableDetail, logo_scale) {
    try {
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
  
      return { message: "Saved successfully" };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = ServiceSettingTamplates;