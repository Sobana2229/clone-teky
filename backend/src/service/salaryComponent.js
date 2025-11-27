if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Throw, List } = require('../../helper/response');
const { sequelize, SalaryComponentEarning, ReimbursementType, SalaryComponentReimbursement, SalaryComponentDefault, SalaryDetailComponent } = require('../database/models');
const MiddlewareAuth = require('../middlewares/auth');
const ValidationSalaryComponent = require('../validations/salaryComponent');

class ServiceSalaryComponent {
  /**
   * Helper function to check if salary component is used in any employee salary detail
   * @param {string} componentUuid - UUID of the salary component
   * @param {string} type - 'earning' or 'reimbursement'
   * @param {object} transaction - Sequelize transaction
   * @returns {boolean} - true if component is used, false otherwise
   */
  static async isComponentUsed(componentUuid, type, transaction = null) {
    try {
      const whereClause = type === 'earning' 
        ? { salaryComponentEarningUuid: componentUuid }
        : { salaryComponentReimbursementUuid: componentUuid };
      
      const options = { where: whereClause };
      if (transaction) {
        options.transaction = transaction;
      }
      
      const count = await SalaryDetailComponent.count(options);
      return count > 0;
    } catch (error) {
      throw error;
    }
  }

  static async list(pagination, filter, organizationsUuid, type) {
    try {
      if (type === "all") {
        // Fetch all reimbursement components
        const reimbursements = await SalaryComponentReimbursement.findAll({
          where: { organizationUuid: organizationsUuid },
          include: [{ model: ReimbursementType, attributes: ['name'] }]
        });

        // Fetch all earning components
        const earnings = await SalaryComponentEarning.findAll({
          where: { organizationUuid: organizationsUuid },
        });

        const defaults = await SalaryComponentDefault.findAll();

        // Format both sets into { value: uuid, label: name }
        const formattedReimbursements = reimbursements.map(item => ({
          value: item.uuid,
          label: item.nameInPayslip,
          type: "reimbursements"
        }));

        const formattedEarnings = earnings.map(item => ({
          value: item.uuid,
          label: item.earningName,
          type: "earnings"
        }));

        const formatteddefaults = defaults.map(item => ({
          value: item.uuid,
          label: item.name,
          type: "global"
        }));

        // Combine and return
        return [
          ...formatteddefaults,
          ...formattedReimbursements,
          ...formattedEarnings
        ];
      }

      const { page, limit, offset } = pagination;
      const options = {
        where: {
          organizationUuid: organizationsUuid,
          // ...filter
        },
        order: [["createdAt", "DESC"]],
      };

      let Model;
      if (type === "reimbursement") {
        Model = SalaryComponentReimbursement;
        options.include = [{ model: ReimbursementType }];
      } else if (type === "earning") {
        Model = SalaryComponentEarning;
      } else {
        throw new Throw()
          .customCode(400)
          .customMessage("Invalid type: must be 'reimbursement', 'earning', or 'all'")
          .build();
      }

      const totalData = await Model.count({ where: options.where });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      const data = await Model.findAll({
        ...options,
        offset,
        limit,
      });

      // Check if each component is used in salary details
      const dataWithUsage = await Promise.all(
        data.map(async (item) => {
          const isUsed = await this.isComponentUsed(item.uuid, type);
          return {
            ...item.toJSON(),
            isUsed
          };
        })
      );

      return new List(dataWithUsage)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      throw error;
    }
  }

  static async getOne(organizationsUuid, type, uuid) {
    try {
      let data;
      if(type === "earning"){
        data = await SalaryComponentEarning.findOne({
          where: {
            organizationUuid: organizationsUuid,
            uuid
          }
        })
      } else if(type === "reimbursement"){
        data = await SalaryComponentReimbursement.findOne({
          where: {
            organizationUuid: organizationsUuid,
            uuid
          }
        })
      }
      
      // Check if component is used and add isUsed flag
      if (data) {
        const isUsed = await this.isComponentUsed(uuid, type);
        return {
          ...data.toJSON(),
          isUsed
        };
      }
      
      return data;
    } catch (error) {
      throw error
    }
  }

  static async getAll(organizationsUuid, type, uuid) {
    try {
      const dataBasic = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Basic"
        }
      })
      // Custom Allowance: Show all active ones, not just those with isSalaryStructure: true
      // Because custom allowance can be used even if not part of salary structure
      const dataCustomAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isActive: true,
          earningType: "Custom Allowance"
        }
      })
      // Bonus: Show all active ones, not just those with isSalaryStructure: true
      // Because bonus can be scheduled earning (isSchedule: true) even if not part of salary structure
      const dataBonus = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isActive: true,
          earningType: "Bonus"
        }
      })
      const dataHouseRentAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "House Rent Allowance"
        }
      })
      const dataDearnessAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Dearness Allowance"
        }
      })
      const dataConveyanceAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Conveyance Allowance"
        }
      })
      const dataChildrenEducationAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Children Education Allowance"
        }
      })
      const dataHostelExpenditureAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Hostel Expenditure Allowance"
        }
      })
      const dataTransportAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Transport Allowance"
        }
      })
      const dataHelperAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Helper Allowance"
        }
      })
      const dataTravellingAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Travelling Allowance"
        }
      })
      const dataUniformAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Uniform Allowance"
        }
      })
      const dataDailyAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Daily Allowance"
        }
      })
      const dataCityCompensatoryAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "City Compensatory Allowance"
        }
      })
      const dataOvertimeAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Overtime Allowance"
        }
      })
      const dataTelephoneAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Telephone Allowance"
        }
      })
      const dataFixedMedicalAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Fixed Medical Allowance"
        }
      })
      const dataProjectAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Project Allowance"
        }
      })
      const dataFoodAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Food Allowance"
        }
      })
      const dataHolidayAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Holiday Allowance"
        }
      })
      const dataEntertainmentAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Entertainment Allowance"
        }
      })
      const dataFoodCoupon = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Food Coupon"
        }
      })
      const dataResearchAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Research Allowance"
        }
      })
      const dataBooksAndPeriodicalsAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Books And Periodicals Allowance"
        }
      })
      const dataFuelAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Fuel Allowance"
        }
      })
      const dataDriverAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Driver Allowance"
        }
      })
      const dataLeaveTravelAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Leave Travel Allowance"
        }
      })
      const dataVehicleMaintenanceAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Vehicle Maintenance Allowance"
        }
      })
      const dataTelephoneAndInternetAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Telephone And Internet Allowance"
        }
      })
      const dataShiftAllowance = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isSalaryStructure: true,
          isActive: true,
          earningType: "Shift Allowance"
        }
      })
      // Commission: Show all active ones, not just those with isSalaryStructure: true
      // Because commission can be scheduled earning (isSchedule: true) even if not part of salary structure
      const dataCommission = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isActive: true,
          earningType: "Commission"
        }
      })
      // Gift Coupon: Show all active ones, not just those with isSalaryStructure: true
      // Because gift coupon can be scheduled earning (isSchedule: true) even if not part of salary structure
      const dataGiftCoupon = await SalaryComponentEarning.findAll({
        where: {
          organizationUuid: organizationsUuid,
          isActive: true,
          earningType: "Gift Coupon"
        }
      })
      const dataReimbursement = await SalaryComponentReimbursement.findAll({
        where: {
          organizationUuid: organizationsUuid,
          markAsActive: true,
        },
        include: [
          {
            model: ReimbursementType
          }
        ]
      })
      const result = {
        earning: [
          {basic: dataBasic},
          {customAllowance: dataCustomAllowance},
          {bonus: dataBonus},
          {commission: dataCommission},
          {houseRentAllowance: dataHouseRentAllowance},
          {dearnessAllowance: dataDearnessAllowance},
          {conveyanceAllowance: dataConveyanceAllowance},
          {childrenEducationAllowance: dataChildrenEducationAllowance},
          {hostelExpenditureAllowance: dataHostelExpenditureAllowance},
          {transportAllowance: dataTransportAllowance},
          {helperAllowance: dataHelperAllowance},
          {travellingAllowance: dataTravellingAllowance},
          {uniformAllowance: dataUniformAllowance},
          {dailyAllowance: dataDailyAllowance},
          {cityCompensatoryAllowance: dataCityCompensatoryAllowance},
          {overtimeAllowance: dataOvertimeAllowance},
          {telephoneAllowance: dataTelephoneAllowance},
          {fixedMedicalAllowance: dataFixedMedicalAllowance},
          {projectAllowance: dataProjectAllowance},
          {foodAllowance: dataFoodAllowance},
          {holidayAllowance: dataHolidayAllowance},
          {entertainmentAllowance: dataEntertainmentAllowance},
          {foodCoupon: dataFoodCoupon},
          {researchAllowance: dataResearchAllowance},
          {booksAndPeriodicalsAllowance: dataBooksAndPeriodicalsAllowance},
          {fuelAllowance: dataFuelAllowance},
          {driverAllowance: dataDriverAllowance},
          {leaveTravelAllowance: dataLeaveTravelAllowance},
          {vehicleMaintenanceAllowance: dataVehicleMaintenanceAllowance},
          {telephoneAndInternetAllowance: dataTelephoneAndInternetAllowance},
          {shiftAllowance: dataShiftAllowance},
          {giftCoupon: dataGiftCoupon},
        ],
        reimbursement: dataReimbursement
      }
      
      return result;
    } catch (error) {
      throw error
    }
  }

  static async modify(input, organizationUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      // If updating existing component, check if it's used
      if (uuid) {
        const isUsed = await this.isComponentUsed(uuid, type, transaction);
        if (isUsed) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Cannot edit: This ${type} component is already assigned to one or more employees`)
            .build();
        }
      }
      
      if(type === "earning"){
        new ValidationSalaryComponent(input)
          // .withEarningName()
          // .withNameInPayslip()
          .withCalculationType()
          .build()
        if(uuid){
          await SalaryComponentEarning.update(
            {
              ...input,
              organizationUuid
            },
            { where: { uuid }, transaction }
          )
        }else{
          await SalaryComponentEarning.create(
            {
              ...input,
              organizationUuid
            },
            { transaction }
          )
        }
      }if(type === "reimbursement"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Reimbursement And FBP Settings',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to view`)
          .build();
          
        if(uuid){
          await SalaryComponentReimbursement.update(
            {
              ...input,
              reimbursementTypeUuid: input.reimbursementType,
              organizationUuid
            },
            { where: { uuid }, transaction }
          )
        }else{
          await SalaryComponentReimbursement.create(
            {
              ...input,
              reimbursementTypeUuid: input.reimbursementType,
              organizationUuid
            },
            { transaction }
          )
        }
      }
      await transaction.commit();
      return `success create ${type?.toUpperCase()} Salary Component`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async updateStatus(organizationUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {  
      // Check if component is used in salary details
      const isUsed = await this.isComponentUsed(uuid, type, transaction);
      if (isUsed) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot change status: This ${type} component is already assigned to one or more employees`)
          .build();
      }

      if(type === "earning"){
        if (uuid) {
          const component = await SalaryComponentEarning.findOne({
            where: { uuid, organizationUuid },
            transaction,
          });

          if (!component) {
            throw new Error("Salary Component not found");
          }
          const newStatus = !component.isActive;
          await SalaryComponentEarning.update(
            { isActive: newStatus },
            { where: { uuid }, transaction }
          );
        }
      } else if (type === "reimbursement"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Reimbursement And FBP Settings',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to view`)
          .build();

        if (uuid) {
          const component = await SalaryComponentReimbursement.findOne({
            where: { uuid, organizationUuid },
            transaction,
          });

          if (!component) {
            throw new Error("Reimbursement Component not found");
          }
          const newStatus = !component.markAsActive;
          await SalaryComponentReimbursement.update(
            { markAsActive: newStatus },
            { where: { uuid }, transaction }
          );
        }
      }
      await transaction.commit();
      return `success create ${type?.toUpperCase()} Salary Component`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async createOptions(input, organizationUuid, type, auth) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "reimbursementType"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Reimbursement And FBP Settings',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to view`)
          .build();

        await ReimbursementType.create(
          {
            ...input,
            organizationUuid
          },
          { transaction }
        )
      }
      await transaction.commit();
      return `success create ${type?.toUpperCase()} Salary Component`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async getOptions(organizationUuid, type, auth) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "reimbursementType"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Reimbursement And FBP Settings',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to view`)
          .build();
          
        const reimbursementTypeData = await ReimbursementType.findAll({
          where: { organizationUuid },
          order: [['createdAt', 'DESC']],
          transaction
        });
        await transaction.commit();
        return reimbursementTypeData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async delete(organizationUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      // Check if component is used in salary details
      const isUsed = await this.isComponentUsed(uuid, type, transaction);
      if (isUsed) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot delete: This ${type} component is already assigned to one or more employees`)
          .build();
      }

      if(type === "earning"){
        await SalaryComponentEarning.destroy({
          where: { uuid, organizationUuid },
          transaction
        })
      } else if(type === "reimbursement"){
        await SalaryComponentReimbursement.destroy({
          where: { uuid, organizationUuid },
          transaction
        })
      }
      await transaction.commit();
      return `success delete ${type?.toUpperCase()} Salary Component`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }
}

module.exports = ServiceSalaryComponent