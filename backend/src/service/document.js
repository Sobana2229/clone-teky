if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { Op } = require("sequelize");
const { Throw, List } = require('../../helper/response');
const { sequelize, DocumentOrg} = require('../database/models');
const { v4: uuidv4 } = require('uuid');
const dayjs = require('dayjs');
const fs = require("fs");
const path = require("path");
const MiddlewareAuth = require('../middlewares/auth');

class ServiceDocument {
  static async modify(input, organizationUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      const { name } = input;
      
      if (uuid) {
        // Update flow
        if (type === 'org') {
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Document',
            'Edit'
          )

          if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Edit`)
            .build();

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
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Document',
            'Create'
          )

          if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Create`)
            .build();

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

  static async get(organizationUuid, type, auth) {
    try {
      if (type === 'org') {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Document',
          'View'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to view`)
          .build();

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

  static async delete(organizationUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      if (type === 'org') {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Document',
          'Delete'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to Delete`)
          .build();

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

  static async modifyDocument(input, organizationUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      return "success upload document";
    } catch (error) {
      await transaction.rollback();
      throw new Throw()
        .customCode(error.code || 500)
        .customMessage(`Failed to modify folder: ${error.message}`)
        .build();
    }
  }

  static async getDocumentList(organizationUuid, type, uuid, auth) {
    try {
      if (type === 'org') {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Document',
          'View'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to view`)
          .build();

        // Validate folder exists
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

        // Get files from folder directory
        const folderPath = path.join(
          __dirname,
          "../../public/uploads/document",
          uuid
        );

        if (!fs.existsSync(folderPath)) {
          return [];
        }

        const files = fs.readdirSync(folderPath);
        
        // Map files to response format
        const documents = files.map(file => {
          const filePath = path.join(folderPath, file);
          const stats = fs.statSync(filePath);
          
          return {
            fileName: file,
            originalName: file,
            fileSize: stats.size,
            uploadedOn: stats.birthtime,
            filePath: `/uploads/document/${uuid}/${file}`
          };
        });

        return documents;
      }

      return [];
    } catch (error) {
      throw new Throw()
        .customCode(error.code || 500)
        .customMessage(`Failed to get documents: ${error.message}`)
        .build();
    }
  }

  static async getAllDocuments(organizationUuid, type, auth) {
    try {
      if (type === 'org') {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Document',
          'View'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to view`)
          .build();

        // Get all folders for organization
        const folders = await DocumentOrg.findAll({
          where: {
            organizationUuid
          }
        });

        const allDocuments = [];

        // Loop through each folder and get files
        for (const folder of folders) {
          const folderPath = path.join(
            __dirname,
            "../../public/uploads/document",
            folder.uuid
          );

          if (fs.existsSync(folderPath)) {
            const files = fs.readdirSync(folderPath);
            
            files.forEach(file => {
              const filePath = path.join(folderPath, file);
              const stats = fs.statSync(filePath);
              
              allDocuments.push({
                fileName: file,
                originalName: file,
                fileSize: stats.size,
                uploadedOn: stats.birthtime,
                filePath: `/uploads/document/${folder.uuid}/${file}`,
                folderName: folder.name,
                folderUuid: folder.uuid
              });
            });
          }
        }

        return allDocuments;
      }

      return [];
    } catch (error) {
      throw new Throw()
        .customCode(error.code || 500)
        .customMessage(`Failed to get all documents: ${error.message}`)
        .build();
    }
  }

  static async deleteDocument(organizationUuid, type, uuid, fileName, auth) {
    const transaction = await sequelize.transaction();
    try {
      if (type === 'org') {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Document',
          'Delete'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to view`)
          .build();
          
        // Validate folder exists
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

        // Delete file from filesystem
        const filePath = path.join(
          __dirname,
          "../../public/uploads/document",
          uuid,
          fileName
        );

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        } else {
          throw new Throw()
            .customCode(404)
            .customMessage("File not found")
            .build();
        }

        await transaction.commit();
        return "Document deleted successfully";
      }

      await transaction.commit();
      return "Document deleted successfully";
    } catch (error) {
      await transaction.rollback();
      throw new Throw()
        .customCode(error.code || 500)
        .customMessage(`Failed to delete document: ${error.message}`)
        .build();
    }
  }
}

module.exports = ServiceDocument;
