if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { WorkLocation, sequelize, City, State, Holiday, Shift, CoreHoursSlotShift, EligibilityCriteriaShift, Country, Departement, Attendance, AttendanceAndShift, AttendanceAndDepartment, AttendanceAndEmploymentType, AttendanceAndUser, EmploymentType, Employee, AttendancePolicy, SenderEmailPreference } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const ValidationLeaveAndAttendance = require('../validations/leaveAndAttendance');
const { Op } = require('sequelize');
const ValidationSenderEmailPreference = require('../validations/senderEmailPreference');

class ServiceSenderEmailPreference {
  static async list(pagination, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const options = {
        where: { organizationUuid: organizationsUuid },
        order: [["createdAt", "DESC"]],
        transaction,
      };
      
      const totalData = await SenderEmailPreference.count({ where: options.where, transaction });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      const data = await SenderEmailPreference.findAll({ ...options, offset, limit });

      await transaction.commit();
      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async findOne(uuid, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type == "holiday"){
        data = await Holiday.findOne({
          where: {
            uuid: uuid,
            organizationUuid: organizationsUuid
          },
          transaction
        });
      }else if(type == "shift"){
        data = await Shift.findOne({
          where: {
            uuid: uuid,
            organizationUuid: organizationsUuid
          },
          include:[
            { model: CoreHoursSlotShift },
            { model: EligibilityCriteriaShift,
              include: [
                {model: Country},
                {model: Departement},
              ]
            },
          ],
          transaction
        });
      }else if(type == "attendance"){
        data = await Attendance.findOne({
          where: {
            uuid: uuid,
            organizationUuid: organizationsUuid
          },
          include:[
            { model: AttendanceAndDepartment,
              include: [
                {model: Departement},
              ]
            },
            { model: AttendanceAndEmploymentType,
              include: [
                {model: EmploymentType},
              ]
            },
            { model: AttendanceAndUser,
              include: [
                {
                  model: Employee,
                  attributes: ['firstName', 'middleName', 'lastName']
                },
              ]
            },
            { model: AttendanceAndShift,
              include: [
                {model: Shift},
              ]
            },
          ],
          transaction
        });
      }

      if (data?.workLocation && typeof data.workLocation === "string") {
        try {
          data.workLocation = JSON.parse(data.workLocation);
        } catch (e) {
          new Throw()
            .customCode(400)
            .customMessage(`Invalid JSON in workLocation: ${data.workLocation}`)
            .build();
          data.workLocation = [];
        }
      }

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async create(input, organizationsUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationSenderEmailPreference(input)
          .withName()
          .withEmail()
          .build()

      await SenderEmailPreference.create({
        ...input,
        isPrimary: false,
        organizationUuid: organizationsUuid
      }, { transaction });
      
      await transaction.commit();
      return "success create Sender Email Preference";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceSenderEmailPreference