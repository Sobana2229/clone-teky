if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const mailer = require('../config/nodemailer')
const { 
  Role, 
  sequelize, 
  Employee, 
  Designation, 
  Departement, 
  EmployeeOrganizationInvitation, 
  Organizations, 
  EmployeePortal 
} = require('../database/models')
const { generateOtp } = require('../../helper/otp')
const { Throw, List } = require('../../helper/response')
const ValidationUser = require('../validations/user')
const path = require('path')
const fs = require('fs')
const { encode, generate8Chars } = require('../../helper/crypto')
const { sign } = require('../../helper/jwt')
const baseUrl = process.env.BASE_URL

class ServiceEmployee {
  static async list(pagination, filter, organizationsUuid) {
    try {
      const { page, limit, offset } = pagination
      const options = {
        where: {
          organizationUuid: organizationsUuid,
        },
        order: [['createdAt', 'DESC']],
      }

      const totalData = await Employee.count({
        where: options.where
      })
      const totalPage = Math.ceil(limit ? totalData / limit : 1)
      const data = await Employee.findAll({
        ...options,
        attributes: [
          'uuid',
          'employeeId', 
          'email', 
          'status',
          'firstName',
          'middleName',
          'lastName',
          'stepComplated',
          'createdAt', 
          'updatedAt'
        ],
        include: [
          { model: Designation },
          { model: Departement }
        ],
        offset,
        limit
      })

      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build()
    } catch (error) {
      throw error
    }
  }

  static async create(input, organizationsUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationUser(input)
        .withFirstName()
        .withMiddleName()
        .withLastName()
        .withJoinDate()
        .withPhoneNumber()
        .withGender()
        .withWorkLocation()
        .withDesignation()
        .withDepartement()
        .withEmail()
        .withStepComplated()
        .withEmployeeId()
        .build()

      const checkStatusEnablePortal = await EmployeePortal.findOne({ 
        where: { 
          organizationUuid: organizationsUuid,
        }, 
        transaction 
      });
      if(input?.isEnablePortalAccess && !checkStatusEnablePortal?.isEnable){
        const err = new Error("Please Enable Employee Portal Access First");
        err.name = "Custom";
        err.code = 400;
        throw err;
      }
      
      const defaultRole = await Role.findOne({ where: { name: "DEFAULT" }, transaction });
      const code = `PaSs${generate8Chars()}${generateOtp()}#!@`;
      const formData = {
        ...input,
        status: "active",
        password: code,
        isEnablePortalAccess: input?.isEnablePortalAccess || false,
        roleUuid: defaultRole?.uuid,
        organizationUuid: organizationsUuid,
      };
      const newEmployee = await Employee.create(formData, { transaction });
      
      if(input?.isEnablePortalAccess){
        const organization = await Organizations.findByPk(organizationsUuid, { transaction });
        const invitaion = await EmployeeOrganizationInvitation.create({
          organizationUuid: organizationsUuid,
          employeeUuid: newEmployee?.uuid,
        }, { transaction });
        
        const invitationCode = sign({ uuid: invitaion?.uuid }, '24h', process.env.JWT_SECRET)
        const linkFormat = `${baseUrl}/invite-employee/${invitationCode}`
        const viewsPath = path.join(__dirname, '../views/inviteEmployee.html');
        let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
        viewsTemplate = viewsTemplate.replace('{{link}}', linkFormat);
        viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
        viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
        viewsTemplate = viewsTemplate.replace('{{password}}', code);
        await mailer.sendMail({
          from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
          to: `${formData?.email}`,
          subject: "Tekydoct Payroll - OTP",
          html: viewsTemplate
        });
      }

      await transaction.commit();
      return "Success Create Employee";
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async invitationValidation(uuid) {
    const transaction = await sequelize.transaction();
    try {
      const employee = await Employee.findByPk(uuid, {
        include: [
          {
            model: Role,
            as: 'role'
          },
        ],
        transaction
      });
      if (!employee) {
        throw new Error("Employee not found");
      }
      
      if(employee?.role?.name === "DEFAULT"){
        const standardEmployeeRole = await Role.findOne({ 
          where: { name: "STANDARD_EMPLOYEE" },
          transaction 
        });
        if (!standardEmployeeRole) {
          throw new Error("Role not found");
        }
  
        employee.roleUuid = standardEmployeeRole.uuid;
        await employee.save({ transaction });
      }

      await transaction.commit();
      return "Success";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceEmployee