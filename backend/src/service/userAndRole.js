if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { sequelize, CategoryPermission, Permission, Role, RolePermission, AdditionalUser, Organizations, AdditionalUserInvitation, Employee } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const { generate8Chars } = require('../../helper/crypto');
const { generateOtp } = require('../../helper/otp');
const { sign } = require('../../helper/jwt');
const baseUrl = process.env.BASE_URL
const path = require('path')
const fs = require('fs');
const mailer = require('../config/nodemailer');
const MiddlewareAuth = require('../middlewares/auth');

class ServiceUserAndRole {
  static async get(organizationUuid, type, pagination, params, auth) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "permission") {
        // Get all permissions grouped by category
        const categories = await CategoryPermission.findAll({
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['uuid', 'name', 'path'],
              order: [['name', 'ASC']]
            }
          ],
          order: [['name', 'ASC']],
          transaction
        });

        if(!categories || categories.length === 0) {
          await transaction.rollback();
          return List([], 'No permissions found', 200);
        }

        // Format response
        const formattedData = categories.map(category => ({
          categoryUuid: category.uuid,
          categoryName: category.name,
          permissions: category.permissions.map(perm => ({
            permissionUuid: perm.uuid,
            permissionName: perm.name,
            permissionPath: perm.path
          }))
        }));

        await transaction.commit();
        return formattedData;
      } else if(type === "role") {
        if(params && Object.keys(params).length === 0){
          const data = await Role.findAll({
              where: {
                  organizationUuid,
              },
              order: [['createdAt', 'DESC']],
              transaction
          });

          await transaction.commit();
          return data;
        }
        const { page, limit, offset } = pagination;
        const options = {
          where: {
            organizationUuid,
          },
          order: [['createdAt', 'DESC']],
          transaction
        };
        const totalData = await Role.count({
          where: options.where,
          transaction
        });
        const totalPage = Math.ceil(limit ? totalData / limit : 1);
        const data = await Role.findAll({
          ...options,
          offset,
          limit
        });

        await transaction.commit();
        return new List(data)
          .customPage(page)
          .customTotalData(totalData)
          .customTotalPage(totalPage)
          .build();
      } else if(type === "user") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Manage Users',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        if(params && Object.keys(params).length === 0){
          const data = await AdditionalUser.findAll({
              where: {
                organizationUuid,
              },
              order: [['createdAt', 'DESC']],
              transaction
          });

          await transaction.commit();
          return data;
        }
        const { page, limit, offset } = pagination;
        const baseWhere = {
          organizationUuid,
        };

        const optionsAdditionalUser = {
          where: baseWhere,
          include: [{ model: Role, as: "role" }],
          order: [['createdAt', 'DESC']],
          transaction
        };

        const excludedRoles = ['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'DEFAULT', 'STANDARD_EMPLOYEE'];
        const optionsEmployee = {
          where: baseWhere,
          include: [{
            model: Role,
            as: 'role',
            where: {
              name: {
                [sequelize.Sequelize.Op.notIn]: excludedRoles
              }
            }
          }],
          order: [['createdAt', 'DESC']],
          transaction
        };

        const totalAdditionalUser = await AdditionalUser.count({ where: baseWhere, transaction });
        const totalEmployee = await Employee.count({ where: baseWhere, transaction });
        const totalData = totalAdditionalUser + totalEmployee;
        const totalPage = Math.ceil(totalData / limit);

        let data = [];
        let remainingLimit = limit;
        let additionalUserOffset = offset;
        let employeeOffset = 0;
        if (additionalUserOffset < totalAdditionalUser) {
          const additionalUsers = await AdditionalUser.findAll({
            ...optionsAdditionalUser,
            offset: additionalUserOffset,
            limit: remainingLimit
          });
          data = data.concat(additionalUsers);
          remainingLimit -= additionalUsers.length;
          if (remainingLimit > 0) {
            employeeOffset = 0;
          }
        } else {
          employeeOffset = additionalUserOffset - totalAdditionalUser;
        }

        if (remainingLimit > 0) {
          const employees = await Employee.findAll({
            ...optionsEmployee,
            offset: employeeOffset,
            limit: remainingLimit
          });
          data = data.concat(employees);
        }

        await transaction.commit();
        return new List(data)
          .customPage(page)
          .customTotalData(totalData)
          .customTotalPage(totalPage)
          .build();
      } else if(type === "role-permissions") {
        // Get role dengan permissions yang sudah di-assign
        const roles = await Role.findAll({
          attributes: ['uuid', 'name', 'description'],
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['uuid', 'name', 'path'],
              through: { attributes: [] },
              include: [
                {
                  model: CategoryPermission,
                  as: 'category',
                  attributes: ['uuid', 'name']
                }
              ]
            }
          ],
          order: [['name', 'ASC']],
          transaction
        });

        if(!roles || roles.length === 0) {
          await transaction.rollback();
          return List([], 'No roles found', 200);
        }

        // Format response
        const formattedRoles = roles.map(role => ({
          roleUuid: role.uuid,
          roleName: role.name,
          roleDescription: role.description,
          permissions: role.permissions.map(perm => ({
            permissionUuid: perm.uuid,
            permissionName: perm.name,
            permissionPath: perm.path,
            category: perm.category
          }))
        }));

        await transaction.commit();
        return List(formattedRoles, 'Role permissions retrieved successfully', 200);

      }
    } catch (error) {
      await transaction.rollback();
      throw new Error(error);
    }
  }

  static async validationInvitation(auth) {
    const transaction = await sequelize.transaction();
    try {
      const {uuid, additionalUserUuid, employeeUuid} = auth; 
      let findOneUser;
      if (additionalUserUuid) {
        findOneUser = await AdditionalUser.findByPk(additionalUserUuid, { transaction });
      } else if (employeeUuid) {
        findOneUser = await AdditionalUser.findOne({
          where: { employeeUuid },
          transaction
        });
      } else {
        findOneUser = null;
      }
      if(employeeUuid){
        const employee = await Employee.findByPk(employeeUuid, { transaction });
        if(!findOneUser){
          throw new Error('Email not invited');
        }
        employee.roleUuid = findOneUser?.roleUuid;
        await employee.save();

        await findOneUser.destroy({
          where: { uuid: additionalUserUuid },
          transaction
        });
      }else{
        if(!findOneUser){
          throw new Error('Email not invited');
        }
        findOneUser.status = 'active';
        await findOneUser.save();
      }
      const checkInvitation = await AdditionalUserInvitation.findByPk(uuid, { transaction })
      if(checkInvitation){
        await AdditionalUserInvitation.destroy({
          where: { uuid },
          transaction
        });
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw(error)
    }
  }

  static async create(input, organizationsUuid, type, auth) {
    const transaction = await sequelize.transaction();
    try {
      if (type === "role") {
        // 1. Insert Role ke database
        const { roleName, description, selectedPermissions } = input;

        const newRole = await sequelize.models.Role.create({
          name: roleName,
          description: description,
          status: "active", // default, bisa juga dari input kalau mau
          organizationUuid: organizationsUuid
        }, { transaction });

        // 2. Bulk insert RolePermission
        if (selectedPermissions && selectedPermissions.length > 0) {
          const rolePermissions = selectedPermissions.map(uuid => ({
            uuid: require('uuid').v4(),
            roleUuid: newRole.uuid,
            permissionUuid: uuid,
            createdAt: new Date(),
            updatedAt: new Date()
          }));

          await sequelize.models.RolePermission.bulkCreate(rolePermissions, { transaction });
        }

        await transaction.commit();
        return `Role "${roleName}" created successfully`;
      } else if (type === "user") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Manage Users',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to create`)
            .build();
        const checkEmployee = await Employee.findOne({
          where: {
            email: input.email,
            organizationUuid: organizationsUuid
          },
          transaction
        })

        const code = `PaSs${generate8Chars()}${generateOtp()}#!@`;
        let newUser;
        if(!checkEmployee){
          newUser = await AdditionalUser.create(
            {
              ...input,
              status: "inactive",
              password: code,
              organizationUuid: organizationsUuid
            },
            { transaction }
          ); 
        }else{
          await AdditionalUser.create(
            {
              ...input,
              status: "inactive",
              organizationUuid: organizationsUuid,
              password: code,
              employeeUuid: checkEmployee.uuid
            },
            { transaction }
          ); 
        }

        const organization = await Organizations.findByPk(organizationsUuid, { transaction });
        const invitaion = await AdditionalUserInvitation.create({
          organizationUuid: organizationsUuid,
          additionalUserUuid: newUser?.uuid || null,
          employeeUuid: checkEmployee?.uuid || null,
        }, { transaction });
        
        const invitationCode = sign({ uuid: invitaion?.uuid }, '24h', process.env.JWT_SECRET)
        const linkFormat = `${baseUrl}/invite-user/${invitationCode}`
        const viewsPath = path.join(__dirname, '../views/inviteUser.html');
        let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
        viewsTemplate = viewsTemplate.replace('{{link}}', linkFormat);
        viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
        viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
        viewsTemplate = viewsTemplate.replace('{{password}}', newUser ? code : "same as password login employee");
        await mailer.sendMail({
          from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
          to: `${input?.email}`,
          subject: "Tekydoct Payroll - Invite User",
          html: viewsTemplate
        });

        await transaction.commit();
        return "User created successfully";
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async update(input, organizationsUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      if (type === "role") {
        if (!input || Object.keys(input).length === 0) {
          // Jika input kosong, toggle status active/inactive
          const role = await sequelize.models.Role.findOne({
            where: { uuid, organizationUuid: organizationsUuid },
            transaction
          });
          if (!role) {
            throw new Error('Role not found');
          }
          const newStatus = role.status === 'active' ? 'inactive' : 'active';

          await sequelize.models.Role.update({ status: newStatus }, {
            where: { uuid, organizationUuid: organizationsUuid },
            transaction
          });

          await transaction.commit();
          return `Role status updated to ${newStatus}`;
        } else {
          const { roleName, description, selectedPermissions } = input;
          // 1. Update data role sesuai uuid dan organisasi
          const [updatedCount] = await sequelize.models.Role.update({
            name: roleName,
            description: description,
            // status: bisa update juga jika perlu
          }, {
            where: {
              uuid,
              organizationUuid: organizationsUuid
            },
            transaction
          });
  
          if (updatedCount === 0) {
            throw new Error('Role not found or no permission to update');
          }
  
          // 2. Delete semua permission saat ini untuk role ini
          await sequelize.models.RolePermission.destroy({
            where: { roleUuid: uuid },
            transaction
          });
  
          // 3. Bulk insert permission yg baru
          if (selectedPermissions && selectedPermissions.length > 0) {
            const rolePermissions = selectedPermissions.map(permissionUuid => ({
              uuid: require('uuid').v4(),
              roleUuid: uuid,
              permissionUuid,
              createdAt: new Date(),
              updatedAt: new Date()
            }));
  
            await sequelize.models.RolePermission.bulkCreate(rolePermissions, { transaction });
          }
  
          await transaction.commit();
          return `Role "${roleName}" updated successfully`;
        }
      } else if (type === "user") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Manage Users',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        if (!input || Object.keys(input).length === 0) {
          // Jika input kosong, toggle status active/inactive
          const user = await AdditionalUser.findOne({
            where: { uuid, organizationUuid: organizationsUuid },
            transaction
          });
          if (!user) {
            throw new Error('user not found');
          }
          const newStatus = user.status === 'active' ? 'inactive' : 'active';

          await AdditionalUser.update({ status: newStatus }, {
            where: { uuid, organizationUuid: organizationsUuid },
            transaction
          });

          await transaction.commit();
          return `User status updated to ${newStatus}`;
        } else {
          const { name, email, roleUuid } = input;
          const user = await AdditionalUser.findOne({
            where: { uuid, organizationUuid: organizationsUuid },
            transaction
          });

          if (!user) {
            await transaction.rollback();
            return `User not found`;
          }
          await user.update({ name, email, roleUuid }, { transaction });

          await transaction.commit();
          return `User updated successfully`;
        }
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async delete(organizationsUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      if (type === "role") {
        // 1. Hapus semua RolePermission yang terkait role ini
        await sequelize.models.RolePermission.destroy({
          where: { roleUuid: uuid },
          transaction
        });

        // 2. Hapus role-nya sendiri
        const deleted = await sequelize.models.Role.destroy({
          where: { uuid, organizationUuid: organizationsUuid },
          transaction
        });

        await transaction.commit();
        if (deleted === 0) {
          throw new Error("Role not found or already deleted");
        }
        return "Role deleted successfully";
      } else if (type === "user") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Manage Users',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to delete`)
            .build();
        const deleted = await AdditionalUser.destroy({
          where: { uuid: uuid },
          transaction
        });
        await transaction.commit();
        if (deleted === 0) {
          throw new Error("Role not found or already deleted");
        }
        return "User deleted successfully";
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getById(organizationsUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      if (type === "role") {
        const role = await Role.findOne({
          where: {
            uuid,
            organizationUuid: organizationsUuid
          },
          attributes: ['uuid', 'name', 'description', 'status', 'organizationUuid'],
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['uuid', 'name', 'path', 'categoryUuid'],
              through: { attributes: [] },
              include: [
                {
                  model: CategoryPermission,
                  as: 'category',
                  attributes: ['uuid', 'name']
                }
              ]
            }
          ],
          transaction
        });

        await transaction.commit();
        if (!role) {
          return null;
        }
        return role;
      } else if (type === "user") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Manage Users',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        const user = await AdditionalUser.findOne({
          where: {
            uuid,
            organizationUuid: organizationsUuid
          },
          include: [
            { model: Role, as: "role" },
          ],
          transaction
        });

        await transaction.commit();
        if (!user) {
          return null;
        }
        return user;
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

}

module.exports = ServiceUserAndRole