if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { WorkLocation, sequelize, City, State, Holiday } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const ValidationLeaveAndAttendance = require('../validations/leaveAndAttendance');
const { Op } = require('sequelize');

class ServiceLeaveAndAttendance {
  static async list(pagination, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const options = {
        where: {
          organizationUuid: organizationsUuid,
        },
        order: [['createdAt', 'DESC']],
        transaction
      };

      let totalData;
      let totalPage;
      let data;
      if(type == "holiday"){
        totalData = await Holiday.count({
          where: options.where,
          transaction
        });
        totalPage = Math.ceil(limit ? totalData / limit : 1);
        data = await Holiday.findAll({
          ...options,
          offset,
          limit
        });
      }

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

  static async createHoliday(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLeaveAndAttendance(input)
        .withHolidayName(type)
        .withStartDate(type)
        .withEndDate(type)
        .withWorkLocation(type)
        .build();

      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      if (endDate < startDate) {
        new Throw()
          .customCode(400)
          .customMessage("End date cannot be before start date")
          .build();
      }

      const duplicate = await Holiday.findOne({
        where: {
          holidayName: input.holidayName,
          organizationUuid: organizationsUuid,
          startDate: startDate,
          endDate: endDate
        },
        transaction
      });
      if (duplicate) {
        new Throw()
          .customCode(409)
          .customMessage("Holiday already exists for this date range")
          .build();
      }

      await Holiday.create({
        organizationUuid: organizationsUuid,
        holidayName: input.holidayName,
        startDate: startDate,
        endDate: endDate,
        description: input.description,
        workLocation: JSON.stringify(input.workLocation)
      }, { transaction });

      await transaction.commit();
      return "success create holiday";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateHoliday(input, organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLeaveAndAttendance(input)
        .withHolidayName(type)
        .withStartDate(type)
        .withEndDate(type)
        .withWorkLocation(type)
        .build();

      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      if (endDate < startDate) {
        new Throw()
          .customCode(400)
          .customMessage("End date cannot be before start date")
          .build();
      }

      const existingHoliday = await Holiday.findByPk(uuid, { transaction });
      if (!existingHoliday) {
        new Throw()
          .customCode(404)
          .customMessage("Holiday Not Found")
          .build();
      }

      const [updatedRows] = await Holiday.update({
        organizationUuid: organizationsUuid,
        holidayName: input.holidayName,
        startDate: startDate,
        endDate: endDate,
        description: input.description,
        workLocation: JSON.stringify(input.workLocation)
      }, { 
        where: { uuid: uuid },
        transaction 
      });

      if (updatedRows === 0) {
        new Throw()
          .customCode(404)
          .customMessage("Failed to update holiday")
          .build();
      }

      await transaction.commit();
      return "success update holiday";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteHoliday(organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingHoliday = await Holiday.findByPk(uuid, { transaction });
      if (!existingHoliday) {
        new Throw()
          .customCode(404)
          .customMessage("Holiday Not Found")
          .build();
      }

      await existingHoliday.destroy({ transaction });
      await transaction.commit();
      return "success delete holiday";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getWorkLocation(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const workLocationData = await WorkLocation.findAll({
        where: { organizationUuid },
        include: [{model: City},{model: State}],
        order: [['createdAt', 'DESC']],
        transaction
      });
      await transaction.commit();
      return workLocationData.map(c => ({
        value: c.uuid,
        label: `${c.workLocationName}`,
      }));
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceLeaveAndAttendance