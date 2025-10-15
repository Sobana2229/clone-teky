if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { Op } = require("sequelize");
const { Throw, List } = require('../../helper/response');
const { sequelize, DocumentOrg} = require('../database/models');
const { v4: uuidv4 } = require('uuid');
const dayjs = require('dayjs');


class ServiceDocument {
  static async modify(input, organizationUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const { name } = input;
      
      if (uuid) {
        // Update flow
        if (type === 'org') {
          const folderName = name.toLowerCase();
          
          // Find folder
          const folder = await DocumentOrg.findOne({
            where: {
              uuid,
              organizationUuid
            }
          });

          if (!folder) {
            throw new Throw()
              .customCode(404)
              .customMessage("Folder not found")
              .build();
          }

          // Check duplicate name (exclude current folder)
          const existingFolder = await DocumentOrg.findOne({
            where: {
              name: folderName,
              organizationUuid,
              uuid: { [Op.ne]: uuid }
            }
          });

          if (existingFolder) {
            throw new Throw()
              .customCode(400)
              .customMessage("Folder name already exists")
              .build();
          }

          // Update folder
          await folder.update({ name: folderName }, { transaction });
          
          await transaction.commit();
          return "Folder updated successfully";
        }
      } else {
        // Create flow
        if (type === 'org') {
          const folderName = name.toLowerCase();
          const existingFolder = await DocumentOrg.findOne({
            where: {
              name: folderName,
              organizationUuid
            }
          });

          if (existingFolder) {
            throw new Throw()
              .customCode(400)
              .customMessage("Folder name already exists")
              .build();
          }
          
          await DocumentOrg.create({
            name: folderName,
            organizationUuid
          }, { transaction });
        }

        await transaction.commit();
        return "Folder created successfully";
      }
    } catch (error) {
      await transaction.rollback();
      throw new Throw()
        .customCode(error.code || 500)
        .customMessage(`Failed to modify folder: ${error.message}`)
        .build();
    }
  }

  static async get(organizationUuid, type) {
    try {
      if (type === 'org') {
        const folders = await DocumentOrg.findAll({
          where: { organizationUuid },
          attributes: ['uuid', 'name', 'createdAt'],
          order: [['createdAt', 'DESC']]
        });

        return folders;
      }

      return [];
    } catch (error) {
      throw new Throw()
        .customCode(500)
        .customMessage(`Failed to get folders: ${error.message}`)
        .build();
    }
  }

  static async delete(organizationUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      if (type === 'org') {
        // Find folder
        const folder = await DocumentOrg.findOne({
          where: {
            uuid,
            organizationUuid
          }
        });

        if (!folder) {
          throw new Throw()
            .customCode(404)
            .customMessage("Folder not found")
            .build();
        }

        // Delete folder
        await folder.destroy({ transaction });
        
        await transaction.commit();
        return "Folder deleted successfully";
      }

      await transaction.commit();
      return "Folder deleted successfully";
    } catch (error) {
      await transaction.rollback();
      throw new Throw()
        .customCode(error.code || 500)
        .customMessage(`Failed to delete folder: ${error.message}`)
        .build();
    }
  }
}

module.exports = ServiceDocument;
