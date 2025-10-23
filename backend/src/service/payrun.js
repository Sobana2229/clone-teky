if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { sequelize, PaySchedule, Employee, SalaryDetail, StatutoryComponentSpk, SalaryComponentReimbursement, ReimbursementType, SalaryDetailComponent, SalaryComponentEarning, PayrunEmployeeSummary, Payrun, PayrunRecordPayment, PayRunRestriction, EmployeeExitPayrun, Organizations, ExitEmployeePoiDeduction, ExitEmployeePoi, Loan, LoanName, ReimbursementEmployeePortal, ReimbursementEmployeePortalBill, Departement, Designation, WorkLocation, EmployeePersonalDetail, DownloadHistoryPayrun, User, LoanPause, LoanPayment, PriorPayrunDetail} = require('../database/models')
const { Throw, List } = require('../../helper/response');
const { Op } = require('sequelize');
const dayjs = require('dayjs');
const XLSX = require('xlsx');
const { getEmployerContributionRate } = require('../../helper/globalHalper');
const {PayrollHelper, monthlyAttributesSalaryComponent} = require('../../helper/payrunHelper');
const ServiceReport = require('./report');

class ServicePayrun {
  static async getNextMonth(organizationUuid, pagination, employeeUuid, year = null, uuid) {
    const transaction = await sequelize.transaction();
    try {
      if (employeeUuid && !uuid) {
        const filterYear = year ? parseInt(year) : dayjs().year();
        const dateFilter = {
          paymentDate: {
            [Op.between]: [
              dayjs().year(filterYear).startOf('year').toDate(),
              dayjs().year(filterYear).endOf('year').toDate()
            ]
          }
        };
        
        const checkPayruns = await Payrun.findAll({
          where: {
            organizationUuid,
            ...dateFilter
          },
          attributes: ['uuid', 'status', 'paymentDate', 'createdAt'],
          order: [['paymentDate', 'DESC']],
          transaction
        });
        
        const dataPaySchedule = await PaySchedule.findOne({
          where: {
            organizationUuid
          },
          attributes: ['uuid', 'payDate'],
          transaction
        });

        // Get employee basic data for consistent naming
        const employee = await Employee.findOne({
          where: { uuid: employeeUuid },
          attributes: ['firstName', 'middleName', 'lastName'],
          transaction
        });

        const employeeName = employee ? `${employee.firstName} ${employee.middleName || ""} ${employee.lastName || ""}`.trim() : 'Unknown Employee';

        // Create base template for all 12 months
        let historicalPayslips = [];
        
        // Generate all 12 months for the year
        for (let month = 0; month < 12; month++) {
          const monthDate = dayjs().year(filterYear).month(month).startOf('month').toDate();
          const monthName = dayjs().year(filterYear).month(month).format('MMMM YYYY');
          
          // Default month data
          const defaultMonthData = {
            month: monthName,
            monthDate: monthDate,
            employeeUuid: employeeUuid,
            employeeName: employeeName,
            paidDays: 30,
            grossPay: 0,
            deductions: 0,
            taxes: 0,
            reimbursements: 0,
            netPay: 0,
            payrunUuid: null,
            payrunStatus: 'draft',
            hasPayslip: false,
            hasTaxWorksheet: false
          };
          
          historicalPayslips.push(defaultMonthData);
        }

        // Update months that have actual payrun data
        if (checkPayruns.length > 0) {
          for (const payrun of checkPayruns) {
            const payrunEmployee = await PayrunEmployeeSummary.findOne({
              where: {
                payrunUuid: payrun.uuid,
                employeeUuid,
                organizationUuid
              },
              transaction
            });

            if (payrunEmployee) {
              // Calculate gross pay from all salary components
              const basicPay = parseFloat(payrunEmployee.basicMonthly || 0);
              const hra = parseFloat(payrunEmployee.hraMonthly || 0);
              const dearnessAllowance = parseFloat(payrunEmployee.dearnessAllowanceMonthly || 0);
              const conveyanceAllowance = parseFloat(payrunEmployee.conveyanceAllowanceMonthly || 0);
              const childrenEducationAllowance = parseFloat(payrunEmployee.childrenEducationAllowanceMonthly || 0);
              const hostelExpenditureAllowance = parseFloat(payrunEmployee.hostelExpenditureAllowanceMonthly || 0);
              const transportAllowance = parseFloat(payrunEmployee.transportAllowanceMonthly || 0);
              const helperAllowance = parseFloat(payrunEmployee.helperAllowanceMonthly || 0);
              const travellingAllowance = parseFloat(payrunEmployee.travellingAllowanceMonthly || 0);
              const uniformAllowance = parseFloat(payrunEmployee.uniformAllowanceMonthly || 0);
              const dailyAllowance = parseFloat(payrunEmployee.dailyAllowanceMonthly || 0);
              const cityCompensatoryAllowance = parseFloat(payrunEmployee.cityCompensatoryAllowanceMonthly || 0);
              const overtimeAllowance = parseFloat(payrunEmployee.overtimeAllowanceMonthly || 0);
              const telephoneAllowance = parseFloat(payrunEmployee.telephoneAllowanceMonthly || 0);
              const fixedMedicalAllowance = parseFloat(payrunEmployee.fixedMedicalAllowanceMonthly || 0);
              const projectAllowance = parseFloat(payrunEmployee.projectAllowanceMonthly || 0);
              const foodAllowance = parseFloat(payrunEmployee.foodAllowanceMonthly || 0);
              const holidayAllowance = parseFloat(payrunEmployee.holidayAllowanceMonthly || 0);
              const entertainmentAllowance = parseFloat(payrunEmployee.entertainmentAllowanceMonthly || 0);
              const foodCoupon = parseFloat(payrunEmployee.foodCouponMonthly || 0);
              const researchAllowance = parseFloat(payrunEmployee.researchAllowanceMonthly || 0);
              const booksAndPeriodicalsAllowance = parseFloat(payrunEmployee.booksAndPeriodicalsAllowanceMonthly || 0);
              const fuelAllowance = parseFloat(payrunEmployee.fuelAllowanceMonthly || 0);
              const driverAllowance = parseFloat(payrunEmployee.driverAllowanceMonthly || 0);
              const leaveTravelAllowance = parseFloat(payrunEmployee.leaveTravelAllowanceMonthly || 0);
              const vehicleMaintenanceAllowance = parseFloat(payrunEmployee.vehicleMaintenanceAllowanceMonthly || 0);
              const telephoneAndInternetAllowance = parseFloat(payrunEmployee.telephoneAndInternetAllowanceMonthly || 0);
              const shiftAllowance = parseFloat(payrunEmployee.shiftAllowanceMonthly || 0);
              const fixedAllowance = parseFloat(payrunEmployee.fixedAllowanceMonthly || 0);
              
              // Calculate total gross pay
              const grossPay = basicPay + hra + dearnessAllowance + conveyanceAllowance + 
                              childrenEducationAllowance + hostelExpenditureAllowance + 
                              transportAllowance + helperAllowance + travellingAllowance + 
                              uniformAllowance + dailyAllowance + cityCompensatoryAllowance + 
                              overtimeAllowance + telephoneAllowance + fixedMedicalAllowance + 
                              projectAllowance + foodAllowance + holidayAllowance + 
                              entertainmentAllowance + foodCoupon + researchAllowance + 
                              booksAndPeriodicalsAllowance + fuelAllowance + driverAllowance + 
                              leaveTravelAllowance + vehicleMaintenanceAllowance + 
                              telephoneAndInternetAllowance + shiftAllowance + fixedAllowance;
              
              // Get other values using correct field names
              const netPay = parseFloat(payrunEmployee.netPayMonthly || 0);
              const deductions = parseFloat(payrunEmployee.totalEmployeeMonthly || 0);
              const taxes = 0; // Not available in current structure
              
              // Calculate reimbursements from earnings
              let totalReimbursements = 0;
              totalReimbursements += parseFloat(payrunEmployee.bonus || 0);
              totalReimbursements += parseFloat(payrunEmployee.commission || 0);
              totalReimbursements += parseFloat(payrunEmployee.leaveEncashment || 0);
              
              const payrunMonth = dayjs(payrun.paymentDate).month();
              
              // Find the corresponding month in historicalPayslips and update it
              const monthIndex = historicalPayslips.findIndex(item => 
                dayjs(item.monthDate).month() === payrunMonth
              );
              
              if (monthIndex !== -1) {
                historicalPayslips[monthIndex] = {
                  ...historicalPayslips[monthIndex],
                  monthDate: payrun.paymentDate,
                  grossPay: grossPay,
                  deductions: deductions,
                  taxes: taxes,
                  reimbursements: totalReimbursements,
                  netPay: netPay,
                  payrunUuid: payrun.uuid,
                  payrunStatus: payrun.status,
                  hasPayslip: true,
                  hasTaxWorksheet: true
                };
              }
            }
          }
        } else {
          // If no payruns exist, get salary detail for all months estimation
          const dataSalaryDetailEmployee = await SalaryDetail.findOne({
            where: {
              organizationUuid,
              employeeUuid
            },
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

          if (dataSalaryDetailEmployee) {
            const annualSalary = Number(dataSalaryDetailEmployee.annualCTC) || Number(dataSalaryDetailEmployee.totalAnnual);
            const grossMonthly = Math.round(annualSalary / 12);

            let reimbursementsMonthly = 0;
            if (dataSalaryDetailEmployee.SalaryDetailComponents && dataSalaryDetailEmployee.SalaryDetailComponents.length > 0) {
              dataSalaryDetailEmployee.SalaryDetailComponents.forEach(component => {
                const amount = parseFloat(component.amount) || 0;
                reimbursementsMonthly += amount;
              });
            }

            const netMonthly = grossMonthly + reimbursementsMonthly;
            
            // Update all months with estimated salary data
            historicalPayslips = historicalPayslips.map(item => ({
              ...item,
              grossPay: grossMonthly,
              reimbursements: reimbursementsMonthly,
              netPay: netMonthly
            }));
          }
        }

        await transaction.commit();
        
        // Calculate totals
        const totalGross = historicalPayslips.reduce((sum, item) => sum + item.grossPay, 0);
        const totalNet = historicalPayslips.reduce((sum, item) => sum + item.netPay, 0);
        const totalDeductions = historicalPayslips.reduce((sum, item) => sum + item.deductions, 0);
        const totalReimbursements = historicalPayslips.reduce((sum, item) => sum + item.reimbursements, 0);
        const totalTaxes = historicalPayslips.reduce((sum, item) => sum + item.taxes, 0);

        return {
          dataPaySchedule,
          historicalPayslips,
          totalNetMonthly: totalNet,
          totalGrossMonthly: totalGross,
          totalTaxesMonthly: totalTaxes,
          totalDeductionsMonthly: totalDeductions,
          totalReimbursementsMonthly: totalReimbursements,
          countRecords: historicalPayslips.length,
          listEmployees: historicalPayslips
        };
      } else if (uuid) {
        const filterYear = year ? parseInt(year) : dayjs().year();
        const dateFilter = {
          paymentDate: {
            [Op.between]: [
              dayjs().year(filterYear).startOf('year').toDate(),
              dayjs().year(filterYear).endOf('year').toDate()
            ]
          }
        };

        const checkPayruns = await Payrun.findAll({
          where: {
            organizationUuid,
            ...dateFilter
          },
          include: [
            {
              model: PayrunRecordPayment,
            }
          ],
          attributes: ['uuid', 'status', 'paymentDate', 'createdAt'],
          order: [['paymentDate', 'DESC']],
          transaction
        });

        const dataPaySchedule = await PaySchedule.findOne({
          where: { organizationUuid },
          attributes: ['uuid', 'payDate'],
          transaction
        });

        const employee = await Employee.findOne({
          where: { uuid },
          attributes: ['firstName', 'middleName', 'lastName'],
          transaction
        });

        const employeeName = employee
          ? `${employee.firstName} ${employee.middleName || ""} ${employee.lastName || ""}`.trim()
          : 'Unknown Employee';

        let historicalPayslips = [];

        for (let month = 0; month < 12; month++) {
          const monthDate = dayjs().year(filterYear).month(month).startOf('month').toDate();
          const monthName = dayjs().year(filterYear).month(month).format('MMMM YYYY');

          historicalPayslips.push({
            month: monthName,
            monthDate: monthDate,
            employeeUuid: uuid,
            employeeName: employeeName,
            paidDays: 30,
            grossPay: 0,
            deductions: 0,
            taxes: 0,
            reimbursements: 0,
            netPay: 0,
            payrunUuid: null,
            payrunStatus: 'draft',
            hasPayslip: false,
            hasTaxWorksheet: false,
            payrunRecordPayments: {}
          });
        }

        if (checkPayruns.length > 0) {
          for (const payrun of checkPayruns) {
            const payrunEmployee = await PayrunEmployeeSummary.findOne({
              where: {
                payrunUuid: payrun.uuid,
                employeeUuid: uuid,
                organizationUuid
              },
              transaction
            });

            if (payrunEmployee) {
              const allowanceFields = [
                'basicMonthly', 'hraMonthly', 'dearnessAllowanceMonthly', 'conveyanceAllowanceMonthly',
                'childrenEducationAllowanceMonthly', 'hostelExpenditureAllowanceMonthly', 'transportAllowanceMonthly',
                'helperAllowanceMonthly', 'travellingAllowanceMonthly', 'uniformAllowanceMonthly', 'dailyAllowanceMonthly',
                'cityCompensatoryAllowanceMonthly', 'overtimeAllowanceMonthly', 'telephoneAllowanceMonthly',
                'fixedMedicalAllowanceMonthly', 'projectAllowanceMonthly', 'foodAllowanceMonthly', 'holidayAllowanceMonthly',
                'entertainmentAllowanceMonthly', 'foodCouponMonthly', 'researchAllowanceMonthly', 'booksAndPeriodicalsAllowanceMonthly',
                'fuelAllowanceMonthly', 'driverAllowanceMonthly', 'leaveTravelAllowanceMonthly', 'vehicleMaintenanceAllowanceMonthly',
                'telephoneAndInternetAllowanceMonthly', 'shiftAllowanceMonthly', 'fixedAllowanceMonthly'
              ];

              const grossPay = allowanceFields.reduce((sum, key) => sum + parseFloat(payrunEmployee[key] || 0), 0);
              const netPay = parseFloat(payrunEmployee.netPayMonthly || 0);
              const deductions = parseFloat(payrunEmployee.totalEmployeeMonthly || 0);
              const taxes = 0;

              let totalReimbursements = 0;
              totalReimbursements += parseFloat(payrunEmployee.bonus || 0);
              totalReimbursements += parseFloat(payrunEmployee.commission || 0);
              totalReimbursements += parseFloat(payrunEmployee.leaveEncashment || 0);

              const payrunMonth = dayjs(payrun.paymentDate).month();
              const monthIndex = historicalPayslips.findIndex(item =>
                dayjs(item.monthDate).month() === payrunMonth
              );

              if (monthIndex !== -1) {
                historicalPayslips[monthIndex] = {
                  ...historicalPayslips[monthIndex],
                  monthDate: payrun.paymentDate,
                  grossPay,
                  deductions,
                  taxes,
                  reimbursements: totalReimbursements,
                  netPay,
                  payrunUuid: payrun.uuid,
                  payrunStatus: payrun.status,
                  hasPayslip: true,
                  hasTaxWorksheet: true,
                  payrunRecordPayments: payrun.PayrunRecordPayment || {}
                };
              }
            }
          }
        } else {
          const dataSalaryDetailEmployee = await SalaryDetail.findOne({
            where: {
              organizationUuid,
              employeeUuid: uuid
            },
            include: [
              {
                model: Employee,
                attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName']
              },
              {
                model: SalaryDetailComponent,
                where: { type: "Reimbursements" },
                required: false
              }
            ],
            transaction
          });

          if (dataSalaryDetailEmployee) {
            const annualSalary = Number(dataSalaryDetailEmployee.annualCTC) || Number(dataSalaryDetailEmployee.totalAnnual);
            const grossMonthly = Math.round(annualSalary / 12);

            let reimbursementsMonthly = 0;
            if (dataSalaryDetailEmployee.SalaryDetailComponents && dataSalaryDetailEmployee.SalaryDetailComponents.length > 0) {
              dataSalaryDetailEmployee.SalaryDetailComponents.forEach(component => {
                reimbursementsMonthly += parseFloat(component.amount) || 0;
              });
            }

            const netMonthly = grossMonthly + reimbursementsMonthly;

            historicalPayslips = historicalPayslips.map(item => ({
              ...item,
              grossPay: grossMonthly,
              reimbursements: reimbursementsMonthly,
              netPay: netMonthly,
              payrunRecordPayments: {}
            }));
          }
        }

        await transaction.commit();

        const totalGross = historicalPayslips.reduce((sum, i) => sum + i.grossPay, 0);
        const totalNet = historicalPayslips.reduce((sum, i) => sum + i.netPay, 0);
        const totalDeductions = historicalPayslips.reduce((sum, i) => sum + i.deductions, 0);
        const totalReimbursements = historicalPayslips.reduce((sum, i) => sum + i.reimbursements, 0);
        const totalTaxes = historicalPayslips.reduce((sum, i) => sum + i.taxes, 0);

        return {
          dataPaySchedule,
          historicalPayslips,
          totalNetMonthly: totalNet,
          totalGrossMonthly: totalGross,
          totalTaxesMonthly: totalTaxes,
          totalDeductionsMonthly: totalDeductions,
          totalReimbursementsMonthly: totalReimbursements,
          countRecords: historicalPayslips.length,
          listEmployees: historicalPayslips
        };
      } 
      else {
        const { page, limit, offset } = pagination;
        
        // ✅ FIX: Check payrun for NEXT MONTH (October salary → November payment)
        const nextMonthStart = dayjs().add(1, 'month').startOf('month').toDate();
        const nextMonthEnd = dayjs().add(1, 'month').endOf('month').toDate();
        
        const checkPayrun = await Payrun.findOne({
          where: {
            organizationUuid,
            paymentDate: {
              [Op.between]: [nextMonthStart, nextMonthEnd]
            }
          },
          attributes: ['uuid', 'status', 'paymentDate'],
          order: [['createdAt', 'DESC']],
          transaction
        });

        const dataPaySchedule = await PaySchedule.findOne({
          where: {
            organizationUuid
          },
          attributes: ['uuid', 'payDate'],
          transaction
        });

        // Enhance pay schedule with current month context
        let enhancedPaySchedule = dataPaySchedule;
        if (dataPaySchedule) {
          // Payment is in NEXT month
          const payDayOfMonth = dayjs(dataPaySchedule.payDate).date();
          const currentMonthPayDate = dayjs().add(1, 'month').date(payDayOfMonth);
          
          enhancedPaySchedule = {
            ...dataPaySchedule.toJSON(),
            currentMonthPayDate: currentMonthPayDate.toDate(),
            isCurrentMonthReady: !checkPayrun,
            currentMonthName: dayjs().format('MMMM YYYY')
          };
        }

        // Use current month end for employee filtering
        const currentMonthEnd = dayjs().endOf('month').toDate();

        let rawSalaryDetailEmployee;
        if (checkPayrun) {
          // Get employees from existing payrun
          const payrunEmployees = await PayrunEmployeeSummary.findAll({
            where: {
              payrunUuid: checkPayrun.uuid,
              organizationUuid
            },
            attributes: ['employeeUuid'],
            transaction
          });
          
          const employeeUuids = payrunEmployees.map(pe => pe.employeeUuid);
          rawSalaryDetailEmployee = await SalaryDetail.findAll({
            where: {
              organizationUuid,
              employeeUuid: {
                [Op.in]: employeeUuids
              }
            },
            include: [
              {
                model: Employee,
                attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName', "isStatutoryComponents"]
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
        } else {
          // Get all active employees for current month payrun preparation
          rawSalaryDetailEmployee = await SalaryDetail.findAll({
            where: {
              organizationUuid
            },
            include: [
              {
                model: Employee,
                attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName', "isStatutoryComponents"],
                where: {
                  joinDate: {
                    [Op.lte]: currentMonthEnd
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
        }

        // Deduplicate employees by employeeUuid
        const employeeMap = new Map();
        rawSalaryDetailEmployee.forEach(item => {
          if (!employeeMap.has(item.employeeUuid)) {
            employeeMap.set(item.employeeUuid, item);
          }
        });
        
        // Convert Map back to array - this removes duplicates
        const dataSalaryDetailEmployee = Array.from(employeeMap.values());

        const dataSpk = await StatutoryComponentSpk.findOne({
          where: {organizationUuid},
          transaction,
        });

        const allEmployees = await Promise.all(
          dataSalaryDetailEmployee.map(async (item) => {
            const checkStatusPayrun = await PayRunRestriction.findOne({
              where: {
                employeeUuid: item.Employee?.uuid,
              },
              transaction
            });
            const annualSalary = Number(item.annualCTC) || Number(item.totalAnnual);
            const grossMonthly = Math.round(annualSalary / 12);
            let employeeDeductionsMonthly = 0;
            let employerBenefitsMonthly = 0;
            
            if (item.Employee?.isStatutoryComponents && dataSpk?.tapNumber && dataSpk?.scpNumber) {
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
              netPay: netMonthly,
              status: checkStatusPayrun
            };
          })
        );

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
          dataPaySchedule: enhancedPaySchedule,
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
          totalPage,
          checkPayrun,
          isCurrentMonthReady: !checkPayrun,
          currentMonth: dayjs().format('MMMM YYYY'),
          currentMonthStatus: checkPayrun ? checkPayrun.status : 'ready'
        };

        return result;
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getPayrunList(organizationUuid, pagination, isFirstPayroll, type, period, all) {
    const transaction = await sequelize.transaction();
    try {
      if(isFirstPayroll){
        const data = await Payrun.findOne({
          where: {
            organizationUuid,
            status: "paid",
            type: "Regular Payroll",
          },
          order: [["paymentDate", "ASC"]],
        });

        const importDataPayroll = await Payrun.findAll({
          where: {
            organizationUuid,
            status: "paid",
            type: "import",
          },
          order: [["paymentDate", "ASC"]],
        });
        const response = {
          firstPayroll: data,
          importDataPayroll
        }
        return response;
      } else if (all){
        const data = await Payrun.findAll({
          where: {
            organizationUuid,
            status: "paid",
          },
          order: [["paymentDate", "ASC"]],
        });
        return data;
      } else if (period && type === "prior-payrun") {
        const records = await PriorPayrunDetail.findAll({
          where: {
            organizationUuid,
            period: period
          },
          transaction
        });

        return records;
      } else if (type === "prior-payrun") {
        const records = await PriorPayrunDetail.findAll({
          where: { organizationUuid },
          order: [['period', 'ASC']],
          attributes: ['period'],
          raw: true,
          transaction
        });

        const periods = Array.from(
          new Set(records.map(r => r.period).filter(p => p))
        );

        // Count unmapped fields
        const unmappedFields = await PriorPayrunDetail.count({
          where: {
            organizationUuid,
            salaryComponentEarningUuid: null,
            salaryComponentReimbursementUuid: null,
            salaryComponentDefaultUuid: null
          },
          transaction
        });

        const formatting = {
          unmappedFields,
          periods
        };

        return formatting;
      } else if (period) {
        console.log(period, "??");
        
        // const records = await PriorPayrunDetail.findAll({
        //   where: { organizationUuid },
        //   order: [['period', 'ASC']],
        //   attributes: ['period'],
        //   raw: true,
        //   transaction
        // });

        // const periods = Array.from(
        //   new Set(records.map(r => r.period).filter(p => p))
        // );

        // // Count unmapped fields
        // const unmappedFields = await PriorPayrunDetail.count({
        //   where: {
        //     organizationUuid,
        //     salaryComponentEarningUuid: null,
        //     salaryComponentReimbursementUuid: null,
        //     salaryComponentDefaultUuid: null
        //   },
        //   transaction
        // });

        // const formatting = {
        //   unmappedFields,
        //   periods
        // };

        // return formatting;
      } else if (type === "prior-payrun-period") {
        const records = await PriorPayrunDetail.findAll({
          where: { organizationUuid },
          order: [["period", "ASC"]],
          attributes: ["period"],
          raw: true
        });

        const periods = Array.from(
          new Set(records.map(r => r.period).filter(p => p))
        );

        return periods;
      } else {
        const { page, limit, offset } = pagination;
        const options = {
          where: {
            organizationUuid,
            status: "paid",
          },
          order: [["paymentDate", "DESC"]],
        };
        const totalData = await Payrun.count({ where: options.where });
        const totalPage = Math.ceil(limit ? totalData / limit : 1);
        const data = await Payrun.findAll({
          ...options,
          offset,
          limit,
        });
  
        return new List(data)
          .customPage(page)
          .customTotalData(totalData)
          .customTotalPage(totalPage)
          .build();
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getDetailEmployeePayrun(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      // **FIX: Import and extend dayjs plugins at the top**
      const isSameOrAfter = require('dayjs/plugin/isSameOrAfter');
      dayjs.extend(isSameOrAfter);
      
      const dataLoan = await Loan.findAll({
        where: { 
          employeeUuid: uuid, 
          organizationUuid, 
        },
        include: [{ model: LoanName }],
        transaction
      });

      const startOfMonth = dayjs().startOf("month").toDate();
      const endOfMonth = dayjs().endOf("month").toDate();
      const currentMonthYear = dayjs().format('YYYY-MM');
      const dataReimbursement = await ReimbursementEmployeePortal.findAll({
        where: { 
          employeeUuid: uuid, 
          organizationUuid,
          status: 'approve',
          claimDate: {
            [Op.between]: [startOfMonth, endOfMonth]
          }
        },
        include: [{ 
          model: ReimbursementEmployeePortalBill, 
          as: 'bills',
          include: [{
            model: SalaryDetailComponent,
            include: [{
              model: SalaryComponentReimbursement
            }]
          }]
        }],
        transaction
      });

      const dataPayrunEmployeeSummary = await PayrunEmployeeSummary.findOne({
        where: { employeeUuid: uuid, organizationUuid },
        include: [{ model: Employee, attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName', "employeeId"] }],
        order: [['createdAt', 'DESC']],
        transaction
      });

      const isLoanPausedThisMonth = async (loanUuid) => {
        const loanPause = await LoanPause.findOne({
          where: {
            loanUuid,
            organizationUuid,
            status: 'active',
            [Op.or]: [
              {
                pauseInstalment: 'immediately',
                resumeDate: {
                  [Op.gte]: dayjs(currentMonthYear).startOf('month').toDate(),
                  [Op.lte]: dayjs(currentMonthYear).endOf('month').toDate(),
                },
              },
              {
                pauseInstalment: 'scheduled',
                pauseDate: { [Op.lte]: currentMonthYear },
                resumeDate: { [Op.gte]: currentMonthYear },
              },
            ],
          },
          transaction,
        });        
        return !!loanPause;
      };

      // **FIX: Updated calculateLoanDeductions with proper plugin usage**
      const calculateLoanDeductions = async (loans) => {
        const results = [];
        const currentDate = dayjs();
        const currentMonthStart = dayjs().startOf('month').toDate();
        const currentMonthEnd = dayjs().endOf('month').toDate();
        
        // **NEW: Batch query all existing payments for current month**
        const existingPaymentsThisMonth = await LoanPayment.findAll({
          where: {
            loanUuid: {
              [Op.in]: loans.map(loan => loan.uuid)
            },
            employeeUuid: uuid,
            organizationUuid,
            payDate: {
              [Op.gte]: currentMonthStart,
              [Op.lte]: currentMonthEnd
            }
          },
          transaction
        });

        // Create a Map for quick lookup
        const paymentMap = new Map();
        existingPaymentsThisMonth.forEach(payment => {
          paymentMap.set(payment.loanUuid, payment);
        });
        
        for (const loan of loans) {
          const disbursementDate = dayjs(loan.disbursementDate);
          const deductionStartDate = dayjs(loan.deductionStartDate);
          let instalmentAmount = parseFloat(loan.instalmentAmount) || 0;
          
          const isLoanDisbursed = currentDate.isSameOrAfter(disbursementDate, 'day');
          const hasRemainingInstalments = loan.paidOffInstalment > 0;
          
          if (isLoanDisbursed && hasRemainingInstalments && parseFloat(loan.instalmentAmount) > 0) {
            
            // **NEW: Check if payment exists using Map lookup**
            const existingPayment = paymentMap.get(loan.uuid);
            
            if (existingPayment) {
              // Payment exists, set amount to 0
              results.push({
                loanUuid: loan.uuid,
                loanName: loan.LoanName.name,
                instalmentAmount: 0, // Skip deduction
                remainingInstalments: loan.paidOffInstalment,
                totalLoanAmount: parseFloat(loan.loanAmount) || 0,
                amountRepaid: parseFloat(loan.amountRepaid) || 0,
                isPaused: false,
                isDeductionStarted: true,
                isAlreadyPaid: true,
                paymentDate: existingPayment.payDate,
                paymentAmount: parseFloat(existingPayment.amount) || 0,
                disbursementDate: loan.disbursementDate,
                deductionStartDate: loan.deductionStartDate
              });
              continue;
            }

            // Continue with existing logic for loans without payments
            const isPaused = await isLoanPausedThisMonth(loan.uuid);
            const isDeductionStarted = currentDate.isSameOrAfter(deductionStartDate, 'day');
            
            if (isPaused || !isDeductionStarted) {
              instalmentAmount = 0;
            }
            
            results.push({
              loanUuid: loan.uuid,
              loanName: loan.LoanName.name,
              instalmentAmount: instalmentAmount,
              remainingInstalments: loan.paidOffInstalment,
              totalLoanAmount: parseFloat(loan.loanAmount) || 0,
              amountRepaid: parseFloat(loan.amountRepaid) || 0,
              isPaused: isPaused,
              isDeductionStarted: isDeductionStarted,
              isAlreadyPaid: false,
              disbursementDate: loan.disbursementDate,
              deductionStartDate: loan.deductionStartDate
            });
          }
        }
        return results;
      };

      // Calculate reimbursement amounts
      const calculateReimbursementDetails = (reimbursements) => {
        const reimbursementDetails = [];
        let totalReimbursementAmount = 0;

        reimbursements.forEach(reimbursement => {
          const approvedAmount = parseFloat(reimbursement.approvedAmount) || 0;
          
          if (approvedAmount > 0) {
            reimbursementDetails.push({
              reimbursementUuid: reimbursement.uuid,
              claimNumber: reimbursement.claimNumber,
              claimDate: reimbursement.claimDate,
              totalAmount: parseFloat(reimbursement.totalAmount) || 0,
              approvedAmount: approvedAmount,
              status: reimbursement.status,
              billsCount: reimbursement.bills?.length || 0,
              bills: reimbursement.bills?.map(bill => ({
                billUuid: bill.uuid,
                billNo: bill.billNo,
                billDate: bill.billDate,
                billAmount: parseFloat(bill.billAmount) || 0,
                remarks: bill.remarks,
                componentData: bill.SalaryDetailComponent?.SalaryComponentReimbursement
              })) || []
            });
            
            totalReimbursementAmount += approvedAmount;
          }
        });

        return {
          details: reimbursementDetails,
          totalAmount: totalReimbursementAmount
        };
      };
      const loanDeductions = await calculateLoanDeductions(dataLoan);
      const totalLoanDeduction = loanDeductions.reduce((sum, loan) => sum + loan.instalmentAmount, 0);
      
      const reimbursementDetails = calculateReimbursementDetails(dataReimbursement);

      // **NEW: Fetch PaySchedule data**
      const dataPaySchedule = await PaySchedule.findOne({
        where: {
          organizationUuid,
        },
        transaction
      });

      if (dataPayrunEmployeeSummary) {
        const plainData = dataPayrunEmployeeSummary.toJSON();
        
        // **NEW: Enhanced attendance-based salary adjustment calculation with PaySchedule and Holiday support**
        const calculateAttendanceAdjustment = async (employeeUuid, organizationUuid, basicMonthly, paySchedule) => {
          try {
            // Determine date range and calculation basis based on salaryCalculation
            let startDate, endDate, totalBaseDays, weekendTreatment;
            
            if (paySchedule?.salaryCalculation === "organization") {
              // Organization-based calculation - pure working days excluding weekends
              const monthStart = dayjs().startOf("month");
              
              // Find the end date that gives us exactly orgWorkingDays working days
              let currentDate = monthStart;
              let workingDaysCount = 0;
              
              // Count working days until we reach orgWorkingDays
              while (workingDaysCount < paySchedule.orgWorkingDays) {
                // Check if current date is a working day (Mon-Fri)
                const dayOfWeek = currentDate.day();
                
                // Skip weekends (0 = Sunday, 6 = Saturday)
                if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                  workingDaysCount++;
                }
                
                // If we haven't reached the target, move to next day
                if (workingDaysCount < paySchedule.orgWorkingDays) {
                  currentDate = currentDate.add(1, 'day');
                }
              }
              
              startDate = monthStart.format('DD-MMM-YYYY');
              endDate = currentDate.format('DD-MMM-YYYY');
              totalBaseDays = paySchedule.orgWorkingDays; // Pure working days
              weekendTreatment = 'unpaid'; // Weekends are unpaid in organization mode
              
            } else {
              // Calendar-based calculation (default)
              startDate = dayjs().startOf("month").format('DD-MMM-YYYY');
              endDate = dayjs().endOf("month").format('DD-MMM-YYYY');
              totalBaseDays = dayjs().daysInMonth();
              weekendTreatment = 'paid'; // Weekends are paid in calendar mode
            }
            
            // Fetch attendance data for determined date range
            const attendanceData = await ServiceReport.getEmployeeAttendanceCalendar(
              {
                startDate: startDate,
                endDate: endDate
              },
              organizationUuid,
              employeeUuid
            );
            
            // **UPDATED: Calculate attendance metrics with paid leave support**
            const attendanceMetrics = {
              totalDays: 0,
              presentDays: 0,
              weekendDays: 0,
              halfDays: 0,
              absentDays: 0,
              holidayDays: 0,
              paidLeaveDays: 0,     // **NEW: Count paid leave days**
              unpaidLeaveDays: 0,   // **NEW: Count unpaid leave days**
              paidDaysEquivalent: 0,
              salaryCalculationMode: paySchedule?.salaryCalculation || 'calendar',
              baseDays: totalBaseDays,
              weekendTreatment: weekendTreatment
            };

            // **UPDATED: Count each attendance status with leave support**
            Object.entries(attendanceData).forEach(([date, status]) => {
              attendanceMetrics.totalDays++;
              
              switch (status.status) {
                case 'present':
                  attendanceMetrics.presentDays++;
                  attendanceMetrics.paidDaysEquivalent += 1.0;
                  break;
                case 'weekend':
                  attendanceMetrics.weekendDays++;
                  if (weekendTreatment === 'paid') {
                    attendanceMetrics.paidDaysEquivalent += 1.0;
                  } else {
                    attendanceMetrics.paidDaysEquivalent += 0.0;
                  }
                  break;
                case 'holiday':
                  attendanceMetrics.holidayDays++;
                  attendanceMetrics.paidDaysEquivalent += 1.0; // Holidays are always paid
                  break;
                // **NEW: Paid leave cases**
                case 'paid-leave':
                  attendanceMetrics.paidLeaveDays++;
                  attendanceMetrics.paidDaysEquivalent += 1.0; // Paid leave = full day pay
                  break;
                // **NEW: Unpaid leave cases**  
                case 'unpaid-leave':
                  attendanceMetrics.unpaidLeaveDays++;
                  attendanceMetrics.paidDaysEquivalent += 0.0; // Unpaid leave = no pay
                  break;
                case 'half-day':
                  attendanceMetrics.halfDays++;
                  attendanceMetrics.paidDaysEquivalent += 0.5;
                  break;
                case 'absent':
                  attendanceMetrics.absentDays++;
                  attendanceMetrics.paidDaysEquivalent += 0.0;
                  break;
                // **NEW: No shift assigned - should be unpaid**
                case 'no-shift-assigned':
                  attendanceMetrics.noShiftDays = (attendanceMetrics.noShiftDays || 0) + 1;
                  attendanceMetrics.paidDaysEquivalent += 0.0; // No shift = no pay
                  break;
                // **NEW: Default case for any unknown status**
                default:
                  attendanceMetrics.unknownStatusDays = (attendanceMetrics.unknownStatusDays || 0) + 1;
                  attendanceMetrics.paidDaysEquivalent += 0.0; // Unknown status = no pay (safe default)
                  break;
              }
            });

            // Calculate daily rate based on determined base days
            const dailyRate = parseFloat(basicMonthly) / totalBaseDays;
            
            // Calculate attendance-adjusted basic salary
            const attendanceAdjustedSalary = dailyRate * attendanceMetrics.paidDaysEquivalent;
            const salaryDeduction = parseFloat(basicMonthly) - attendanceAdjustedSalary;
            
            return {
              originalBasicSalary: parseFloat(basicMonthly),
              dailyRate: dailyRate,
              totalDaysInMonth: totalBaseDays,
              attendanceMetrics: attendanceMetrics,
              attendanceAdjustedSalary: attendanceAdjustedSalary,
              salaryDeduction: salaryDeduction,
              attendanceData: attendanceData,
              payScheduleInfo: {
                salaryCalculation: paySchedule?.salaryCalculation || 'calendar',
                orgWorkingDays: paySchedule?.orgWorkingDays || null,
                dateRange: `${startDate} to ${endDate}`,
                baseDays: totalBaseDays,
                weekendTreatment: weekendTreatment
              }
            };
            
          } catch (error) {
            return {
              originalBasicSalary: parseFloat(basicMonthly),
              dailyRate: parseFloat(basicMonthly) / dayjs().daysInMonth(),
              totalDaysInMonth: dayjs().daysInMonth(),
              attendanceMetrics: null,
              attendanceAdjustedSalary: parseFloat(basicMonthly),
              salaryDeduction: 0,
              attendanceData: null,
              payScheduleInfo: null
            };
          }
        };

        // Calculate attendance adjustment - PASS dataPaySchedule as parameter
        const attendanceAdjustment = await calculateAttendanceAdjustment(
          plainData.employeeUuid, 
          organizationUuid, 
          plainData.basicMonthly,
          dataPaySchedule  // Add PaySchedule data
        );

        const grossPay = monthlyAttributesSalaryComponent.reduce((sum, field) => {
          let fieldValue = parseFloat(plainData[field]) || 0;
          
          // Apply attendance adjustment to basicMonthly only
          if (field === 'basicMonthly') {
            fieldValue = attendanceAdjustment.attendanceAdjustedSalary;
          }
          
          return sum + fieldValue;
        }, 0);

        const additionalEarnings = (parseFloat(plainData.bonus) || 0) + 
                                  (parseFloat(plainData.commission) || 0) + 
                                  (parseFloat(plainData.leaveEncashment) || 0);

        const totalGrossPay = grossPay + additionalEarnings;

        const benefitDeductions = (parseFloat(plainData.totalEmployeeMonthly) || 0);
        const totalDeductions = benefitDeductions + totalLoanDeduction;
        const benefits = (parseFloat(plainData.totalEmployerMonthly) || 0) + benefitDeductions;
        
        const netPay = totalGrossPay - totalDeductions + reimbursementDetails.totalAmount;

        await transaction.commit();
        
        return {
          ...plainData,
          payrollCalculation: {
            employeeUuid: plainData.employeeUuid,
            employeeName: PayrollHelper.formatEmployeeName(plainData.Employee),
            paidDays: attendanceAdjustment.attendanceMetrics?.paidDaysEquivalent || plainData.paidDay || 30,
            grossPay: totalGrossPay,
            deductions: totalDeductions,
            taxes: 0,
            benefits: benefits,
            reimbursements: reimbursementDetails.totalAmount,
            netPay: netPay,
            // NEW: Attendance-related fields
            originalBasicSalary: attendanceAdjustment.originalBasicSalary,
            attendanceAdjustedBasicSalary: attendanceAdjustment.attendanceAdjustedSalary,
            attendanceDeduction: attendanceAdjustment.salaryDeduction,
            dailyRate: attendanceAdjustment.dailyRate
          },
          benefitDetails: {
            admin: plainData.admin,
            totalEmployeeMonthly: plainData.totalEmployeeMonthly,
            totalEmployerMonthly: plainData.totalEmployerMonthly,
          },
          loanDetails: loanDeductions,
          reimbursementDetails: reimbursementDetails.details,
          totalLoanDeduction: totalLoanDeduction,
          totalReimbursementAmount: reimbursementDetails.totalAmount,
          // NEW: Enhanced attendance details with PaySchedule info and Holiday support
          attendanceDetails: {
            totalDaysInMonth: attendanceAdjustment.totalDaysInMonth,
            attendanceMetrics: attendanceAdjustment.attendanceMetrics,
            dailyRate: attendanceAdjustment.dailyRate,
            attendanceData: attendanceAdjustment.attendanceData,
            payScheduleInfo: attendanceAdjustment.payScheduleInfo
          }
        };
      }

      // Continue with existing salary detail logic if no payrun summary found...
      const dataSalaryDetailEmployee = await SalaryDetail.findOne({
        where: { employeeUuid: uuid, organizationUuid },
        attributes: ['uuid', 'organizationUuid', 'employeeUuid', 'annualCTC', 'totalAnnual', ...monthlyAttributesSalaryComponent],
        include: [
          { model: Employee, attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName'] },
          { model: SalaryDetailComponent, where: { type: "Reimbursements" }, required: false }
        ],
        transaction
      });

      if (!dataSalaryDetailEmployee) {
        await transaction.rollback();
        return null;
      }
      
      const checkEmployee = await Employee.findOne({
        where: {
          uuid: uuid,
          organizationUuid: organizationUuid,
        },
        transaction,
      });

      let dataSpk = null;
      const foreignOrNull = new Set(["Foreigner", null, undefined]);
      if (!checkEmployee || foreignOrNull.has(checkEmployee?.citizenCategory)) {
        dataSpk = null;
      } else {
        dataSpk = await StatutoryComponentSpk.findOne({
          where: { organizationUuid: organizationUuid },
          transaction,
        });

        if (!dataSpk) {
          throw new Throw()
            .customCode(404)
            .customMessage("SPK not found for this organization")
            .build();
        }
      }

      const benefitDetails = PayrollHelper.calculateBenefitDetails(dataSpk, Math.round((Number(dataSalaryDetailEmployee.annualCTC) || Number(dataSalaryDetailEmployee.totalAnnual)) / 12));
      
      const existingReimbursements = PayrollHelper.calculateReimbursements(dataSalaryDetailEmployee.SalaryDetailComponents);
      
      const totalReimbursements = existingReimbursements + reimbursementDetails.totalAmount;
      
      const payrollSummary = PayrollHelper.calculatePayrollSummary(dataSalaryDetailEmployee, benefitDetails, totalReimbursements, totalLoanDeduction);

      await transaction.commit();

      return {
        ...dataSalaryDetailEmployee.toJSON(),
        payrollCalculation: PayrollHelper.formatPayrollCalculation(dataSalaryDetailEmployee, payrollSummary),
        benefitDetails: PayrollHelper.formatBenefitDetails(dataSpk, benefitDetails),
        loanDetails: loanDeductions,
        reimbursementDetails: reimbursementDetails.details,
        totalLoanDeduction: totalLoanDeduction,
        totalReimbursementAmount: reimbursementDetails.totalAmount
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async downloadPayrun(organizationUuid, query, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const { date } = query;
      const isEmployee = await Employee.findByPk(uuid, { transaction });
      await DownloadHistoryPayrun.create(
        { 
          organizationUuid,
          dateDownload: new Date(),
          employeeUuid: isEmployee ? uuid : null,
          userUuid: isEmployee ? null : uuid,
        }, 
        { transaction }
      );

      const startOfMonth = dayjs(date).startOf("month").toDate();
      const endOfMonth = dayjs(date).endOf("month").toDate();
      const DataPayrun = await Payrun.findOne({
        where: {
          paymentDate: {
            [Op.between]: [startOfMonth, endOfMonth],
          },
          organizationUuid,
        },
        include: [
          {
            model: PayrunEmployeeSummary,
            include: [
              {
                model: Employee,
                attributes: [
                  'uuid', 'employeeId', 'firstName', 'middleName', 'lastName',
                  'joinDate'
                ],
                include: [
                  { model: Departement, attributes: ['name'] },
                  { model: Designation, attributes: ['name'] },
                  {
                    model: WorkLocation,
                    attributes: ['workLocationName']
                  }
                ]
              }
            ]
          }
        ],
        transaction
      });

      if (!DataPayrun) {
        await transaction.rollback();
        return { error: 'No payrun found for the specified date' };
      }

      const employeeUuids = DataPayrun.PayrunEmployeeSummaries.map(summary => summary.Employee.uuid);
      const employeePersonalDetails = await EmployeePersonalDetail.findAll({
        where: {
          employeeUuid: {
            [Op.in]: employeeUuids
          }
        },
        attributes: ['employeeUuid', 'dateOfBirth', 'dateOfExit'],
        transaction
      });

      const personalDetailMap = {};
      employeePersonalDetails.forEach(detail => {
        personalDetailMap[detail.employeeUuid] = detail;
      });

      const workbook = XLSX.utils.book_new();      
      const headers = [
        'Payroll Type',
        'Employee No',
        'Employee Name', 
        'Department',
        'Designation',
        'Work Location',
        'Date of Joining',
        'Date of Birth',
        'Last Working Day'
      ];
      const rows = DataPayrun.PayrunEmployeeSummaries.map(summary => {
        const employee = summary.Employee;
        const personalDetail = personalDetailMap[employee.uuid];
        return [
          DataPayrun.type || 'Regular Payroll',
          employee?.employeeId || '',
          `${employee?.firstName || ''} ${employee?.middleName || ''} ${employee?.lastName || ''}`.trim(),
          employee?.Departement?.name || '',
          employee?.Designation?.name || '',
          employee?.WorkLocation?.workLocationName || '',
          employee?.joinDate ? dayjs(employee.joinDate).format('DD/MM/YYYY') : '',
          personalDetail?.dateOfBirth ? dayjs(personalDetail.dateOfBirth).format('DD/MM/YYYY') : '',
          personalDetail?.dateOfExit ? dayjs(personalDetail.dateOfExit).format('DD/MM/YYYY') : '',
        ];
      });

      const worksheetData = [headers, ...rows];
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      const columnWidths = [
        { wch: 15 }, // Payroll Type
        { wch: 15 }, // Employee No
        { wch: 25 }, // Employee Name
        { wch: 15 }, // Department
        { wch: 15 }, // Designation
        { wch: 18 }, // Work Location
        { wch: 15 }, // Date of Joining
        { wch: 15 }, // Date of Birth
        { wch: 15 }  // Last Working Day
      ];
      worksheet['!cols'] = columnWidths;      
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Employee Payrun Details');

      const buffer = XLSX.write(workbook, { 
        type: 'buffer', 
        bookType: 'xlsx' 
      });
      await transaction.commit();
      return {
        success: true,
        data: DataPayrun,
        excel: {
          buffer: buffer,
          filename: `Payrun_${dayjs(date).format('YYYY_MM')}.xlsx`,
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        }
      };

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createDetailEmployeePayrun(input, organizationUuid, uuid, payrunUuid = null, existingTransaction = null) {
    const transaction = existingTransaction || await sequelize.transaction();
    const shouldCommit = !existingTransaction;
    try {
      const { data, earnings } = input;
      for (const el of data?.loanDetails || []) {
        const dataLoan = await Loan.findByPk(el?.loanUuid, {
          include: [{ model: Employee, attributes: ["uuid"] }],
          transaction
        });

        if (!dataLoan) {
          throw new Throw()
            .customCode(404)
            .customMessage(`Loan not found`)
            .build();
        }

        const paidCount = await LoanPayment.count({
          where: {
            loanUuid: el.loanUuid,
            organizationUuid
          },
          transaction
        });
        const nextInstalment = paidCount + 1;
        if (nextInstalment > dataLoan.paidOffInstalment) {
          throw new Error(`Cannot exceed maximum instalments (${dataLoan.paidOffInstalment})`);
        }

        // Check if LoanPayment already exists for this payrun period
        const existingLoanPayment = await LoanPayment.findOne({
          where: {
            organizationUuid,
            loanUuid: el.loanUuid,
            employeeUuid: dataLoan.Employee?.uuid,
            payrunUuid: payrunUuid
          },
          transaction
        });

        if (!existingLoanPayment) {
          await LoanPayment.create({
            organizationUuid,
            loanUuid: el.loanUuid,
            employeeUuid: dataLoan.Employee?.uuid,
            payDate: dayjs().format("YYYY-MM-DD"),
            instalment: nextInstalment,
            payrunUuid: payrunUuid,
            amount: el.instalmentAmount
          }, { transaction });
          dataLoan.amountRepaid = (Number(dataLoan.amountRepaid) || 0) + Number(el.instalmentAmount);
          await dataLoan.save({ transaction });
        }
      }

      const finalPayrunUuid = payrunUuid || input.payrunUuid || null;
      const payrunSummaryPayload = PayrollHelper.createPayrunSummaryPayload(
        organizationUuid, 
        uuid, 
        data, 
        earnings,
        data.benefitDetails,
        finalPayrunUuid
      );
      const existingSummary = await PayrunEmployeeSummary.findOne({
        where: { 
          employeeUuid: uuid, 
          organizationUuid,
          payrunUuid: finalPayrunUuid
        },
        transaction
      });
      
      let result;
      if (existingSummary) {
        result = await existingSummary.update(payrunSummaryPayload, { transaction });
      } else {
        result = await PayrunEmployeeSummary.create(payrunSummaryPayload, { transaction });
      }
      
      if (shouldCommit) {
        await transaction.commit();
      }
      return existingSummary ? 'Payrun employee summary updated successfully' : 'Payrun employee summary created successfully';
    } catch (error) {
      if (shouldCommit) {
        await transaction.rollback();
      }
      throw error;
    }
  }

  static async findInitiateExit(organizationUuid, uuid) {
    try {
      const employeeExit = await EmployeeExitPayrun.findOne({
        where: {
          organizationUuid,
          employeeUuid: uuid,
        },
        include: [
          {
            model: Organizations,
            as: 'organizationDetail',
            attributes: ['uuid', 'name'],
          },
          {
            model: Employee,
            attributes: ['uuid', 'firstName', 'lastName'],
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      return employeeExit;
    } catch (error) {
      throw error;
    }
  }

  static async createPoiExit(input, organizationUuid, employeeUuid) {
    const transaction = await sequelize.transaction();
    try {
      const { deductions, ...poiData } = input;
      let existingPoi = await ExitEmployeePoi.findOne({
        where: {
          organizationUuid,
          employeeUuid
        },
        transaction
      });

      let exitPoi;
      if (existingPoi) {
        await existingPoi.update(poiData, { transaction });
        exitPoi = existingPoi;
        await ExitEmployeePoiDeduction.destroy({
          where: {
            exitEmployeePoiUuid: existingPoi.uuid,
            organizationUuid
          },
          transaction
        });
      } else {
        exitPoi = await ExitEmployeePoi.create({
          ...poiData,
          organizationUuid,
          employeeUuid
        }, { transaction });
      }

      if (deductions && deductions.length > 0) {
        const deductionsData = deductions.map(deduction => ({
          ...deduction,
          organizationUuid,
          exitEmployeePoiUuid: exitPoi.uuid
        }));

        await ExitEmployeePoiDeduction.bulkCreate(deductionsData, { transaction });
      }

      await transaction.commit();
      return `Employee POI successfully Created`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async findPoiExit(organizationUuid, uuid) {
    try {
      const exitPoi = await ExitEmployeePoi.findOne({
        where: {
          uuid,
          organizationUuid
        },
        include: [
          {
            model: ExitEmployeePoiDeduction,
            as: 'Deductions'
          }
        ]
      });

      return exitPoi;
    } catch (error) {
      throw error;
    }
  }

  static async getPoiExit(organizationUuid) {
    try {
      const exitPoi = await EmployeeExitPayrun.findAll({
        where: {
          organizationUuid
        },
        include: [
          {
            model: ExitEmployeePoi,
            include: [
              {
                model: ExitEmployeePoiDeduction,
                as: 'Deductions'
              }
            ]
          },
          {
            model: Employee,
            attributes: ['uuid', 'firstName', 'lastName'],
          },
        ]
      });

      return exitPoi;
    } catch (error) {
      throw error;
    }
  }

  static async getDownloadPayrunHistory(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const startOfMonth = dayjs().startOf("month").toDate();
      const endOfMonth = dayjs().endOf("month").toDate();
      const data = await DownloadHistoryPayrun.findAll({
        where: {
          organizationUuid,
          dateDownload: {
            [Op.between]: [startOfMonth, endOfMonth],
          },
        },
        include: [
          {
            model: Employee,
            attributes: ["uuid", "firstName", "lastName"],
          },
          {
            model: User,
            attributes: ["uuid", "name"],
          },
        ],
        transaction,
      });
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async changeStatusEmployee(input, organizationUuid, uuid, type) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "status"){
        const checkPayrun = await PayRunRestriction.findOne({
          where: {
            organizationUuid,
            employeeUuid: uuid,
          },
          transaction,
        });
  
        if (checkPayrun) {
          await checkPayrun.update(
            {
              ...input,
              status: input?.status === "Skip Payroll" ? "skipped" : "salary hold",
            },
            { transaction }
          );
  
          await transaction.commit();
          return `Payrun restriction ${input?.status} updated successfully`;
        } else {
          await PayRunRestriction.create(
            {
              ...input,
              organizationUuid,
              employeeUuid: uuid,
              status: input?.status === "Skip Payroll" ? "skipped" : "salary hold",
            },
            { transaction }
          );
  
          await transaction.commit();
          return `Payrun restriction ${input?.status} created successfully`;
        }
      }else{
        await PayRunRestriction.destroy({
          where: {
            organizationUuid,
            employeeUuid: uuid,
          },
          transaction,
        });
        await transaction.commit();
        return `Payrun restriction ${input?.status} deleted successfully`;
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modifyPriorPayrunDetail(input, organizationUuid, selectedPeriod) {
    const transaction = await sequelize.transaction();
    try {
      if (selectedPeriod) {
        // UPDATE: delete existing records for this period, then recreate
        await PriorPayrunDetail.destroy({
          where: {
            organizationUuid,
            period: selectedPeriod
          },
          transaction
        });

        const rowsToUpdate = input?.data?.map(item => ({
          organizationUuid,
          name: item.name || null,
          value: item.value || null,
          period: selectedPeriod,
          savePrefs: input?.savePrefs || false,
          salaryComponentEarningUuid: item.type === 'earnings' ? item.uuid || null : null,
          salaryComponentReimbursementUuid: item.type === 'reimbursements' ? item.uuid || null : null,
          createdAt: new Date(),
          updatedAt: new Date()
        }));

        await PriorPayrunDetail.bulkCreate(rowsToUpdate, { transaction });
        await transaction.commit();
        return "Prior payrun detail updated successfully";
      } else {
        // CREATE new details
        const rowsToCreate = input?.data?.map(item => ({
          organizationUuid,
          name: item.name || null,
          value: item.value || null,
          period: input?.period || "",
          savePrefs: input?.savePrefs || false,
          salaryComponentEarningUuid: item.type === 'earnings' ? item.uuid || null : null,
          salaryComponentReimbursementUuid: item.type === 'reimbursements' ? item.uuid || null : null,
          createdAt: new Date(),
          updatedAt: new Date()
        }));

        await PriorPayrunDetail.bulkCreate(rowsToCreate, { transaction });
        await transaction.commit();
        return "Prior payrun detail created successfully";
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modifyPriorPayrun(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      // 1. Offset days from schedule
      const paySchedule = await PaySchedule.findOne({
        where: { organizationUuid },
        transaction
      });
      const offsetDays = paySchedule?.orgWorkingDays || 0;

      // 2. Distinct prior periods
      const detailRecords = await PriorPayrunDetail.findAll({
        where: { organizationUuid },
        attributes: ['period'],
        raw: true,
        transaction
      });
      const periods = Array.from(
        new Set(detailRecords.map(r => r.period).filter(Boolean))
      );

      // 3. Build rows untuk upsert
      const rows = periods
        .map(periodStr => {
          const parsed = dayjs(periodStr.replace(',', '') + ' 1', 'MMMM YYYY D');
          const paymentDate = parsed.add(offsetDays, 'day').toDate();
          return {
            organizationUuid,
            status: 'paid',
            type: 'import',
            paymentDate,
            detail: `Imported prior payrun for ${periodStr}`,
            numberEmployees: null,
            taxes: null,
            benefit: null,
            deduction: null,
            payrollCost: null,
            totalNetPay: null,
            postJournalEntries: false,
            reason: null,
            createdAt: new Date(),
            updatedAt: new Date()
          };
        });

      // 4. Upsert: update jika ada, create jika tidak
      for (const row of rows) {
        await Payrun.findOrCreate({
          where: {
            organizationUuid: row.organizationUuid,
            type: 'import',
            paymentDate: row.paymentDate // ✅ Unique key
          },
          defaults: row,
          transaction
        });
      }

      await transaction.commit();
      return 'Payrun records created/updated successfully';
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createPayrun(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const checkPayrun = await Payrun.findOne({
        where: {
          organizationUuid,
          paymentDate: {
            [Op.lte]: dayjs().add(1, "month").endOf("month").toDate()
          }
        },
        transaction
      });

      let newPayrun;
      if (checkPayrun) {
        await checkPayrun.update({
          paymentDate: input.paymentDate,
          numberEmployees: input.numberEmployees,
          taxes: input.taxes,
          benefit: input.benefit,
          deduction: input.deduction,
          totalNetPay: input.totalNetPay,
          payrollCost: input.payrollCost,
          postJournalEntries: input.postJournalEntries,
          status: "draft",
          type: "Regular Payroll"
        }, { transaction });

        newPayrun = checkPayrun;
      } else {
        newPayrun = await Payrun.create({
          paymentDate: input.paymentDate,
          numberEmployees: input.numberEmployees,
          taxes: input.taxes,
          benefit: input.benefit,
          deduction: input.deduction,
          totalNetPay: input.totalNetPay,
          payrollCost: input.payrollCost,
          postJournalEntries: input.postJournalEntries,
          organizationUuid,
          status: "draft",
          type: "Regular Payroll"
        }, { transaction });
      }

      const payrunUuid = newPayrun.uuid;
      const employeeUuids = input.data.listEmployees.map(emp => emp.employeeUuid);
      const employees = await Employee.findAll({
        attributes: ['uuid'],
        where: {
          uuid: {
            [Op.in]: employeeUuids
          },
          organizationUuid
        },
        transaction
      });

      for (const employee of employees) {
        // Check if PayrunEmployeeSummary already exists for this specific payrun
        const existingSummary = await PayrunEmployeeSummary.findOne({
          where: { 
            employeeUuid: employee.uuid, 
            organizationUuid,
            payrunUuid: payrunUuid // Add payrunUuid to check specific payrun
          },
          transaction
        });
        
        if (existingSummary) {
          const existingEarnings = [];
          if (existingSummary.bonus && parseFloat(existingSummary.bonus) > 0) {
            existingEarnings.push({
              type: "bonus",
              amount: existingSummary.bonus.toString()
            });
          }
          if (existingSummary.commission && parseFloat(existingSummary.commission) > 0) {
            existingEarnings.push({
              type: "commission", 
              amount: existingSummary.commission.toString()
            });
          }
          if (existingSummary.leaveEncashment && parseFloat(existingSummary.leaveEncashment) > 0) {
            existingEarnings.push({
              type: "leaveEncashment",
              amount: existingSummary.leaveEncashment.toString()
            });
          }

          const employeeDetailData = await this.getDetailEmployeePayrun(organizationUuid, employee.uuid); 
          if (employeeDetailData) {
            const employeePayrunInput = {
              data: employeeDetailData,
              earnings: existingEarnings
            };
            await this.createDetailEmployeePayrun(
              employeePayrunInput, 
              organizationUuid, 
              employee.uuid, 
              payrunUuid, 
              transaction,
            );
          }
        } else {
          const employeeDetailData = await this.getDetailEmployeePayrun(organizationUuid, employee.uuid);
          if (employeeDetailData) {
            const employeePayrunInput = {
              data: employeeDetailData,
              earnings: []
            };
            await this.createDetailEmployeePayrun(
              employeePayrunInput, 
              organizationUuid, 
              employee.uuid, 
              payrunUuid, 
              transaction
            );
          }
        }
      }
      
      await transaction.commit();
      return 'Payrun created successfully with preserved earnings';
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modifyPayrun(input, organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      if (!uuid) {
        const lastPayrun = await Payrun.findOne(
          {
            order: [["createdAt", "DESC"]],
          },
          { transaction }
        );

        if (lastPayrun) {
          if (lastPayrun.status === "draft") {
            const loanPayments = await LoanPayment.findAll({
              where: { payrunUuid: lastPayrun.uuid },
              transaction,
            });
            for (const lp of loanPayments) {
              const loan = await Loan.findByPk(lp.loanUuid, { transaction });
              if (loan) {
                loan.paidOffInstalment = Math.max((loan.paidOffInstalment || 0) - 1, 0);
                loan.amountRepaid = Math.max(
                  (Number(loan.amountRepaid) || 0) - Number(lp.amount || 0),
                  0
                );
                await loan.save({ transaction });
              }
            }
            await LoanPayment.destroy({
              where: { payrunUuid: lastPayrun.uuid },
              transaction,
            });

            await PayrunRecordPayment.destroy({
              where: { payrunUuid: lastPayrun.uuid },
              transaction,
            });
            await PayrunEmployeeSummary.destroy({
              where: { payrunUuid: lastPayrun.uuid },
              transaction,
            });
            await PayRunRestriction.destroy({
              where: { payrunUuid: lastPayrun.uuid },
              transaction,
            });
            await lastPayrun.destroy({ transaction });
          } else if (lastPayrun.status === "paymentDue") {
            lastPayrun.status = "reject";
            lastPayrun.reason = input.reason;
            await lastPayrun.save({ transaction });
          } else if (lastPayrun.status === "reject") {
            lastPayrun.status = "draft";
            await lastPayrun.save({ transaction });
          } else if (lastPayrun.status === "paid") {
            lastPayrun.status = "paymentDue";
            await lastPayrun.save({ transaction });
          }
        }
        await transaction.commit();
        return "Payrun updated successfully";
      }
      const checkPayrun = await Payrun.findByPk(uuid, { transaction });
      if (!checkPayrun) {
        throw new Throw()
          .customCode(404)
          .customMessage(`Payrun not found`)
          .build();
      };

      if (checkPayrun.status === "draft" || checkPayrun.status === "paymentDue") {
        const payrunData = {
          paymentDate: input.paymentDate,
          numberEmployees: input.numberEmployees,
          taxes: input.taxes,
          benefit: input.benefit,
          deduction: input.deduction,
          totalNetPay: input.totalNetPay,
          payrollCost: input.payrollCost,
          postJournalEntries:
            typeof input.postJournalEntries === "boolean"
              ? input.postJournalEntries
              : true,
        };

        const payrunRecordPaymentData =
          typeof input.postJournalEntries === "object" && input.postJournalEntries !== null
            ? {
                paymentDate: input.postJournalEntries.paymentDate,
                paidThroughAccount: input.postJournalEntries.paidThroughAccount,
                sendPayslipNotification: input.postJournalEntries.sendPayslipNotification,
                countEmployees: input.postJournalEntries.countEmployees,
              }
            : null;

        await checkPayrun.update(payrunData, { transaction });
        const checkPayrunRecordPayment = await PayrunRecordPayment.findOne({
          where: {
            payrunUuid: checkPayrun.uuid,
          },
          transaction,
        });

        if (!checkPayrunRecordPayment) {
          if (payrunRecordPaymentData) {
            await PayrunRecordPayment.create(
              {
                ...payrunRecordPaymentData,
                organizationUuid,
                payrunUuid: checkPayrun.uuid,
              },
              { transaction }
            );
          } else {
          }
        } else {
          if (payrunRecordPaymentData) {
            await checkPayrunRecordPayment.update(payrunRecordPaymentData, { transaction });
          } else {
          }
        }
      }

      const oldStatusPayrun = checkPayrun.status;
      checkPayrun.status =
        checkPayrun.status === "draft" || checkPayrun.status === "reject" ? "paymentDue" : "paid";

      if(oldStatusPayrun == "reject" && checkPayrun.status == "paymentDue"){
        checkPayrun.reason = ""
      }
      
      await checkPayrun.save({ transaction });
      await transaction.commit();
      return checkPayrun?.status === "draft"
        ? "Payrun updated and payment record created successfully"
        : "Payrun updated successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteCacheDetailEmployee(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      await PayrunEmployeeSummary.destroy({
        where: {
          employeeUuid: uuid,
          organizationUuid
        },
        transaction
      });
      await transaction.commit();
      return 'Payrun employee summary deleted successfully';
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServicePayrun