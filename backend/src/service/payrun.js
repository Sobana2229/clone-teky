if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { sequelize, PaySchedule, Employee, SalaryDetail, StatutoryComponentSpk, SalaryComponentReimbursement, ReimbursementType, SalaryDetailComponent, SalaryComponentEarning, PayrunEmployeeSummary, Payrun } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const { Op } = require('sequelize');
const dayjs = require('dayjs');
const { getEmployerContributionRate } = require('../../helper/globalHalper');
const { monthlyAttributesSalaryComponent } = require('../../../frontend/data/dummy');

class ServicePayrun {
  static async getCurrentMonth(organizationUuid, pagination) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const dataPaySchedule = await PaySchedule.findOne({
        where: {
          organizationUuid
        },
        attributes: ['uuid', 'payDate'],
        transaction
      });

      const dataSalaryDetailEmployee = await SalaryDetail.findAll({
        where: {
          organizationUuid
        },
        include: [
          {
            model: Employee,
            attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName'],
            where: {
              joinDate: {
                [Op.lte]: dayjs().endOf('month').toDate()
              }
            }
          },
          {
            model: SalaryDetailComponent,
            where: {
              type: "Reimbursements",
            },
            required: false
          }
        ],
        transaction
      });

      const dataSpk = await StatutoryComponentSpk.findOne({
        where: {organizationUuid},
        transaction,
      });

      const allEmployees = dataSalaryDetailEmployee.map(item => {
        const annualSalary = Number(item.annualCTC) || Number(item.totalAnnual);
        const grossMonthly = Math.round(annualSalary / 12);
        let employeeDeductionsMonthly = 0;
        let employerBenefitsMonthly = 0;
        
        if (dataSpk?.isEnable && dataSpk.tapNumber && dataSpk.scpNumber) {
          const pfWagesMonthly = grossMonthly;
          const employeeRate = 8.5;
          const employeeContributionMonthly = Math.round(pfWagesMonthly * (employeeRate / 100));

          const employerConfig = getEmployerContributionRate(pfWagesMonthly);
          let employerContributionMonthly = 0;
          if (employerConfig.fixedAmount > 0 && employerConfig.rate === 0) {
            employerContributionMonthly = employerConfig.fixedAmount;
          } else {
            employerContributionMonthly = Math.round(pfWagesMonthly * (employerConfig.rate / 100));
            if (employerConfig.minAmount && employerContributionMonthly < employerConfig.minAmount) {
              employerContributionMonthly = employerConfig.minAmount;
            }
          }

          let adminMonthly = 0;
          if (dataSpk.isAdminCharges && dataSpk.adminFee) {
            const adminFee = parseFloat(dataSpk.adminFee) || 0;
            if (dataSpk.deductionCycle === 'Monthly') {
              adminMonthly = adminFee;
            } else if (dataSpk.deductionCycle === 'Annually') {
              adminMonthly = Math.round(adminFee / 12);
            }  
          }
          employerBenefitsMonthly = employeeContributionMonthly + employerContributionMonthly + adminMonthly; 
        }

        let reimbursementsMonthly = 0;
        if (item.SalaryDetailComponents && item.SalaryDetailComponents.length > 0) {
          item.SalaryDetailComponents.forEach(component => {
            const amount = parseFloat(component.amount) || 0;
            reimbursementsMonthly += amount;
          });
        }

        const netMonthly = grossMonthly - employeeDeductionsMonthly + reimbursementsMonthly;
        return {
          employeeUuid: item.employeeUuid,
          employeeName: `${item.Employee.firstName} ${item.Employee.middleName || ""} ${item.Employee.lastName || ""}`.trim(),
          paidDays: 30,
          grossPay: grossMonthly,
          deductions: employeeDeductionsMonthly,
          taxes: 0,
          benefits: employerBenefitsMonthly,
          reimbursements: reimbursementsMonthly,
          netPay: netMonthly
        };
      });

      const fullPayroll = allEmployees.map(item => ({
        employeeUuid: item.employeeUuid,
        grossMonthly: item.grossPay,
        deductionsMonthly: item.deductions,
        netMonthly: item.netPay,
        taxesMonthly: item.taxes
      }));

      const totalNetMonthly = fullPayroll.reduce((acc, cur) => acc + cur.netMonthly, 0);
      const totalGrossMonthly = fullPayroll.reduce((acc, cur) => acc + cur.grossMonthly, 0);
      const totalTaxesMonthly = fullPayroll.reduce((acc, cur) => acc + cur.taxesMonthly, 0);
      const totalDeductionsMonthly = fullPayroll.reduce((acc, cur) => acc + cur.deductionsMonthly, 0);
      const totalBenefitsMonthly = allEmployees.reduce((acc, cur) => acc + cur.benefits, 0);
      const totalReimbursementsMonthly = allEmployees.reduce((acc, cur) => acc + cur.reimbursements, 0);
      const countEmployees = dataSalaryDetailEmployee.length;

      const totalData = countEmployees;
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      
      const startIndex = offset || 0;
      const endIndex = (offset || 0) + (limit || totalData);
      const listEmployees = allEmployees.slice(startIndex, endIndex);
      const payroll = fullPayroll.slice(startIndex, endIndex);

      await transaction.commit();
      const result = {
        dataPaySchedule,
        payroll,
        totalNetMonthly,
        totalGrossMonthly,
        totalTaxesMonthly,
        totalDeductionsMonthly,
        totalBenefitsMonthly,
        totalReimbursementsMonthly,
        countEmployees,
        listEmployees,
        page,
        totalData,
        totalPage
      };

      return result;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getDetailEmployeePayrun(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const dataPayrunEmployeeSummary = await PayrunEmployeeSummary.findOne({
        where: {
          employeeUuid: uuid,
          organizationUuid,
        },
        include: [
          {
            model: Employee,
            attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName']
          },
        ],
        order: [['createdAt', 'DESC']],
        transaction
      });
      
      if(dataPayrunEmployeeSummary){
        const plainData = dataPayrunEmployeeSummary.toJSON();
        const grossPay = monthlyAttributesSalaryComponent.reduce((sum, field) => {
          return sum + (parseFloat(plainData[field]) || 0);
        }, 0);
        
        // Add additional earnings (bonus, commission, leaveEncashment)
        const additionalEarnings = (parseFloat(plainData.bonus) || 0) + 
                                  (parseFloat(plainData.commission) || 0) + 
                                  (parseFloat(plainData.leaveEncashment) || 0);
        
        const totalGrossPay = grossPay + additionalEarnings;
        const deductions = (parseFloat(plainData.totalEmployeeMonthly) || 0);
        const benefits = (parseFloat(plainData.totalEmployerMonthly) || 0) + deductions;
        const reimbursements = 0;
        const netPay = parseFloat(plainData.netPayMonthly) || (totalGrossPay - deductions + reimbursements);
        
        await transaction.commit();
        
        const result = {
          ...plainData,
          payrollCalculation: {
            employeeUuid: plainData.employeeUuid,
            employeeName: `${plainData.Employee.firstName} ${plainData.Employee.middleName || ""} ${plainData.Employee.lastName || ""}`.trim(),
            paidDays: plainData.paidDay || 30,
            grossPay: totalGrossPay,
            deductions: deductions,
            taxes: 0,
            benefits: benefits,
            reimbursements: reimbursements,
            netPay: netPay
          },
          benefitDetails: {
            admin: plainData.admin,
            totalEmployeeMonthly: plainData.totalEmployeeMonthly,
            totalEmployerMonthly: plainData.totalEmployerMonthly,
          }
        };
        
        return result;
      }

      const dataSalaryDetailEmployee = await SalaryDetail.findOne({
        where: {
          employeeUuid: uuid,
          organizationUuid,
        },
        attributes: [
          'uuid',
          'organizationUuid', 
          'employeeUuid',
          'annualCTC',
          'totalAnnual',
          ...monthlyAttributesSalaryComponent
        ],
        include: [
          {
            model: Employee,
            attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName']
          },
          {
            model: SalaryDetailComponent,
            where: {
              type: "Reimbursements",
            },
            required: false
          }
        ],
        transaction
      });

      if (!dataSalaryDetailEmployee) {
        await transaction.rollback();
        return null;
      }

      const dataSpk = await StatutoryComponentSpk.findOne({
        where: { organizationUuid },
        transaction,
      });

      const annualSalary = Number(dataSalaryDetailEmployee.annualCTC) || Number(dataSalaryDetailEmployee.totalAnnual);
      const grossMonthly = Math.round(annualSalary / 12);
      let employeeDeductionsMonthly = 0;
      let employerBenefitsMonthly = 0;

      // Function untuk calculate benefit details (sama seperti frontend)
      const calculateBenefitDetails = (dataSpk, grossMonthly) => {
        const benefitItems = [];
        
        if (!dataSpk?.isEnable) {
          return benefitItems;
        }

        const pfWagesMonthly = grossMonthly;
        
        if (dataSpk.tapNumber && dataSpk.scpNumber) {
          const employeeRate = 8.5;
          const employeeContributionMonthly = Math.round(pfWagesMonthly * (employeeRate / 100));
          const employeeContributionAnnual = employeeContributionMonthly * 12;
          
          // SPK Employee Contribution
          benefitItems.push({
            uuid: 'spk-employee',
            name: 'SPK - Employee Contribution',
            calculationType: `${employeeRate}% of Wages`,
            monthly: employeeContributionMonthly,
            annual: employeeContributionAnnual,
            description: 'Employee\'s contribution to Employee Provident Fund',
            type: 'employee_cost'
          });

          // SPK Employer Contribution
          const employerConfig = getEmployerContributionRate(pfWagesMonthly);
          let employerContributionMonthly = 0;
          let calculationType = '';
          
          if (employerConfig.fixedAmount > 0 && employerConfig.rate === 0) {
            employerContributionMonthly = employerConfig.fixedAmount;
            calculationType = `Fixed $${employerConfig.fixedAmount}`;
          } else {
            employerContributionMonthly = Math.round(pfWagesMonthly * (employerConfig.rate / 100));
            if (employerConfig.minAmount && employerContributionMonthly < employerConfig.minAmount) {
              employerContributionMonthly = employerConfig.minAmount;
              calculationType = `${employerConfig.rate}% of Wages (min $${employerConfig.minAmount})`;
            } else {
              calculationType = `${employerConfig.rate}% of Wages`;
            }
          }
          
          const employerContributionAnnual = employerContributionMonthly * 12;
          benefitItems.push({
            uuid: 'spk-employer',
            name: 'SPK - Employer Contribution',
            calculationType: calculationType,
            monthly: employerContributionMonthly,
            annual: employerContributionAnnual,
            description: 'Employer\'s contribution to Employee Provident Fund',
            type: 'employer_cost'
          });

          // Update total deductions for payroll calculation
          employeeDeductionsMonthly = employeeContributionMonthly;
          employerBenefitsMonthly += employeeContributionMonthly + employerContributionMonthly;
        }

        // SPK Admin Charges
        if (dataSpk.isAdminCharges && dataSpk.adminFee) {
          const adminFee = parseFloat(dataSpk.adminFee) || 0;
          let adminMonthly = 0;
          
          if (dataSpk.deductionCycle === 'Monthly') {
            adminMonthly = adminFee;
          } else if (dataSpk.deductionCycle === 'Annually') {
            adminMonthly = Math.round(adminFee / 12);
          }
          
          benefitItems.push({
            uuid: 'spk-admin',
            name: 'SPK Admin Charges',
            calculationType: `${dataSpk.deductionCycle} - $${adminFee}`,
            monthly: adminMonthly,
            annual: adminMonthly * 12,
            description: 'Administrative charges for SPK management',
            type: 'employer_cost'
          });

          employerBenefitsMonthly += adminMonthly;
        }
        
        return benefitItems;
      };

      // Calculate benefit details
      const benefitDetails = calculateBenefitDetails(dataSpk, grossMonthly);

      // Recalculate employeeDeductionsMonthly dan employerBenefitsMonthly berdasarkan benefitDetails
      employeeDeductionsMonthly = 0;
      employerBenefitsMonthly = 0;

      if (benefitDetails.length > 0) {
        const employeeDeductions = benefitDetails.filter(item => item.type === 'employee_cost');
        const employerCosts = benefitDetails.filter(item => item.type === 'employer_cost');
        
        employeeDeductionsMonthly = employeeDeductions.reduce((sum, item) => sum + item.monthly, 0);
        employerBenefitsMonthly = employeeDeductions.reduce((sum, item) => sum + item.monthly, 0) + 
                                employerCosts.reduce((sum, item) => sum + item.monthly, 0);
      }

      // Calculate reimbursements
      let reimbursementsMonthly = 0;
      if (dataSalaryDetailEmployee.SalaryDetailComponents && dataSalaryDetailEmployee.SalaryDetailComponents.length > 0) {
        dataSalaryDetailEmployee.SalaryDetailComponents.forEach(component => {
          const amount = parseFloat(component.amount) || 0;
          reimbursementsMonthly += amount;
        });
      }

      const netMonthly = grossMonthly - employeeDeductionsMonthly + reimbursementsMonthly;
      await transaction.commit();

      const result = {
        ...dataSalaryDetailEmployee.toJSON(),
        payrollCalculation: {
          employeeUuid: dataSalaryDetailEmployee.employeeUuid,
          employeeName: `${dataSalaryDetailEmployee.Employee.firstName} ${dataSalaryDetailEmployee.Employee.middleName || ""} ${dataSalaryDetailEmployee.Employee.lastName || ""}`.trim(),
          paidDays: 30,
          grossPay: grossMonthly,
          deductions: employeeDeductionsMonthly,
          taxes: 0,
          benefits: employerBenefitsMonthly,
          reimbursements: reimbursementsMonthly,
          netPay: netMonthly
        },
        benefitDetails: {
          admin: dataSpk?.adminFee,
          totalEmployeeMonthly: benefitDetails.filter(item => item.type === 'employee_cost').reduce((sum, item) => sum + item.monthly, 0),
          // totalEmployerMonthly: benefitDetails.filter(item => item.type === 'employer_cost').reduce((sum, item) => sum + item.monthly, 0),
          totalEmployerMonthly: benefitDetails.filter(item => item.type === 'employee_cost').reduce((sum, item) => sum + item.monthly, 0),
        }
      };

      return result;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createDetailEmployeePayrun(input, organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const { data, earnings } = input;
      const earningsObject = {};
      earnings.forEach(earning => {
        if (earning.type && earning.amount) {
          earningsObject[earning.type] = parseFloat(earning.amount) || 0;
        }
      });
      
      const payrunSummaryPayload = {
        organizationUuid: organizationUuid,
        employeeUuid: uuid,
        paidDay: data.payrollCalculation?.paidDays || 30,
        
        // === Monthly salary components ===
        basicMonthly: parseFloat(data.basicMonthly) || 0,
        hraMonthly: parseFloat(data.hraMonthly) || 0,
        dearnessAllowanceMonthly: parseFloat(data.dearnessAllowanceMonthly) || 0,
        conveyanceAllowanceMonthly: parseFloat(data.conveyanceAllowanceMonthly) || 0,
        childrenEducationAllowanceMonthly: parseFloat(data.childrenEducationAllowanceMonthly) || 0,
        hostelExpenditureAllowanceMonthly: parseFloat(data.hostelExpenditureAllowanceMonthly) || 0,
        transportAllowanceMonthly: parseFloat(data.transportAllowanceMonthly) || 0,
        helperAllowanceMonthly: parseFloat(data.helperAllowanceMonthly) || 0,
        travellingAllowanceMonthly: parseFloat(data.travellingAllowanceMonthly) || 0,
        uniformAllowanceMonthly: parseFloat(data.uniformAllowanceMonthly) || 0,
        dailyAllowanceMonthly: parseFloat(data.dailyAllowanceMonthly) || 0,
        cityCompensatoryAllowanceMonthly: parseFloat(data.cityCompensatoryAllowanceMonthly) || 0,
        overtimeAllowanceMonthly: parseFloat(data.overtimeAllowanceMonthly) || 0,
        telephoneAllowanceMonthly: parseFloat(data.telephoneAllowanceMonthly) || 0,
        fixedMedicalAllowanceMonthly: parseFloat(data.fixedMedicalAllowanceMonthly) || 0,
        projectAllowanceMonthly: parseFloat(data.projectAllowanceMonthly) || 0,
        foodAllowanceMonthly: parseFloat(data.foodAllowanceMonthly) || 0,
        holidayAllowanceMonthly: parseFloat(data.holidayAllowanceMonthly) || 0,
        entertainmentAllowanceMonthly: parseFloat(data.entertainmentAllowanceMonthly) || 0,
        foodCouponMonthly: parseFloat(data.foodCouponMonthly) || 0,
        researchAllowanceMonthly: parseFloat(data.researchAllowanceMonthly) || 0,
        booksAndPeriodicalsAllowanceMonthly: parseFloat(data.booksAndPeriodicalsAllowanceMonthly) || 0,
        fuelAllowanceMonthly: parseFloat(data.fuelAllowanceMonthly) || 0,
        driverAllowanceMonthly: parseFloat(data.driverAllowanceMonthly) || 0,
        leaveTravelAllowanceMonthly: parseFloat(data.leaveTravelAllowanceMonthly) || 0,
        vehicleMaintenanceAllowanceMonthly: parseFloat(data.vehicleMaintenanceAllowanceMonthly) || 0,
        telephoneAndInternetAllowanceMonthly: parseFloat(data.telephoneAndInternetAllowanceMonthly) || 0,
        shiftAllowanceMonthly: parseFloat(data.shiftAllowanceMonthly) || 0,
        fixedAllowanceMonthly: parseFloat(data.fixedAllowanceMonthly) || 0,
        
        // === Net Pay ===
        netPayMonthly: parseFloat(data.payrollCalculation?.netPay) || 0,
        
        // === Benefits ===
        totalEmployeeMonthly: parseFloat(data.benefitDetails?.totalEmployeeMonthly) || 0,
        totalEmployerMonthly: parseFloat(data.benefitDetails?.totalEmployerMonthly) || 0,
        admin: parseFloat(data.benefitDetails?.admin) || 0,
        
        // === Additional Earnings dari form ===
        bonus: earningsObject.bonus || 0,
        commission: earningsObject.commission || 0,
        leaveEncashment: earningsObject.leaveEncashment || 0
      };

      // Check if record exists (update) or create new - tanpa payrunUuid di where clause
      const existingSummary = await PayrunEmployeeSummary.findOne({
        where: {
          employeeUuid: uuid,
          organizationUuid: organizationUuid
        },
        transaction
      });
      
      let result;
      if (existingSummary) {
        result = await existingSummary.update(payrunSummaryPayload, { transaction });
      } else {
        result = await PayrunEmployeeSummary.create(payrunSummaryPayload, { transaction });
      }
      
      await transaction.commit();
      return existingSummary ? 'Payrun employee summary updated successfully' : 'Payrun employee summary created successfully';
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createPayrun(input, organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const newPayrun =await Payrun.create({
        ...input,
        organizationUuid,
        status: "paymentDue",
        type: "Regular Payroll"
      }, { transaction });

      // create PayrunEmployeeSummary untuk semua employee yang ada
      
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServicePayrun