const { LoanName, sequelize, Loan, Employee, LoanPause } = require('../database/models')
const { List, Throw } = require('../../helper/response')
const ValidationLoan = require('../validations/loan');
const { generateLoanNumber } = require('../../helper/globalHalper');
const dayjs = require('dayjs');
const { Op } = require('sequelize');

class Serviceloan {
  static async get(organizationUuid, pagination, employeeUuid, isSalaryAdvance) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const options = {
        where: {
          organizationUuid,
          ...(employeeUuid && { employeeUuid }),
          ...(isSalaryAdvance && { isSalaryAdvance })
        },
        include: [
          { model: LoanName },
          { 
            model: Employee,
            attributes: ['firstName', 'middleName', 'lastName']
          },
        ],
        order: [['createdAt', 'DESC']],
        transaction
      };
      const totalData = await Loan.count({
        where: options.where,
        transaction
      });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      const data = await Loan.findAll({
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
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  static async getOne(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const data = await Loan.findOne({
        where: {
          uuid,
          organizationUuid
        },
        include: [
          { model: LoanName },
          { 
            model: Employee,
            attributes: ['firstName', 'middleName', 'lastName', 'employeeId']
          },
        ],
        transaction
      });

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getLoanPause(organizationUuid, userLogin, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const data = await LoanPause.findOne({
        where: {
          organizationUuid,
          loanUuid: uuid,
        },
        transaction,
      });
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getLoanEmployee(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const data = await Loan.findAll({
        where: {
          organizationUuid
        },
        include: [
          { model: LoanName },
          { 
            model: Employee,
            where:{
              uuid, uuid
            },
            attributes: ['firstName', 'middleName', 'lastName', 'employeeId']
          },
        ],
        transaction
      });
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getLoanName(organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      if(type == "option"){
        const loanNameData = await LoanName.findAll({
          order: [['createdAt', 'DESC']],
          where: {
            organizationUuid
          },
          transaction
        });
        await transaction.commit();
        return loanNameData.map(c => ({
          value: c.uuid,
          label: c.name,
          perquisiteRate: c.perquisiteRate
        }));
      }else{
        const data = await LoanName.findAll({
          where: {
            organizationUuid
          },
        },
        { transaction })
        await transaction.commit()
        return data;
      }
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  static async create(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLoan(input)
        .withDisbursementDate()
        .withEmployeeUuid()
        .withLoanAmount()
        .withLoanNameUuid()
        // .withPerquisiteRate()
        .withReason()
        .build()

      await Loan.create({
        ...input,
        organizationUuid,
        loanNumber: generateLoanNumber(),
        amountRepaid: 0,
      }, { transaction })
      await transaction.commit()
      return "success create loan"
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  static async createLoanName(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLoan(input)
        .withName()
        // .withPerquisiteRate()
        .build()

      const lowerCaseName = input.name.trim().toLowerCase();
      const existingLoanName = await LoanName.findOne({
        where: {
          name: lowerCaseName,
          organizationUuid
        },
        transaction
      })
      if(existingLoanName){
        throw new Throw()
          .customCode(400)
          .customMessage(`Loan name with name ${input.name} already exist`)
          .build()
      }
      await LoanName.create({
        ...input,
        name: lowerCaseName,
        organizationUuid
      }, { transaction })

      await transaction.commit()
      return "success create loan name"
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  static async createPauseLoan(input, organizationUuid, loanUuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingPause = await LoanPause.findOne({
        where: {
          loanUuid,
          organizationUuid,
          status: ['pending', 'active'],
        },
        transaction
      });

      if (existingPause) {
        await existingPause.update({
          pauseInstalment: input.pauseInstalment,
          pauseDate: input.pauseInstalment === "immediately" ? null : input.pauseDate,
          resumeDate: input.resumeDate,
          reason: input.reason,
          status: 'active',
          updated_at: new Date()
        }, { transaction });
      } else {
        await LoanPause.create({
          organizationUuid,
          loanUuid,
          pauseInstalment: input.pauseInstalment,
          pauseDate: input.pauseInstalment === "immediately" ? null : input.pauseDate,
          resumeDate: input.resumeDate,
          reason: input.reason,
          status: 'active'
        }, { transaction });
      }

      await transaction.commit();
      return "success create Pause Loan";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = Serviceloan