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
const MiddlewareAuth = require('../middlewares/auth');

class ServicePayrun {
  static async getNextMonth(organizationUuid, pagination, employeeUuid, year = null, uuid, auth, period = null) {
    const transaction = await sequelize.transaction();
    try {
      if (employeeUuid && !uuid) {
        const filterYear = year ? parseInt(year) : dayjs().year();
        const dateFilter = {
          paymentDate: {
            [Op.between]: [
              dayjs(`${filterYear}-01-01`).startOf('day').toDate(),
              dayjs(`${filterYear}-12-31`).endOf('day').toDate()
            ]
          }
        };

        const checkPayruns = await Payrun.findAll({
          where: {
            organizationUuid,
            ...dateFilter,
            status: 'paid' // Only get payruns with 'paid' status
          },
          include: [
            {
              model: PayrunRecordPayment
            }
          ],
          attributes: ['uuid', 'status', 'paymentDate', 'createdAt'],
          order: [['paymentDate', 'DESC']],
          transaction
        });

        const dataPaySchedule = await PaySchedule.findOne({
          where: { organizationUuid },
          transaction
        });

        const employee = await Employee.findOne({
          where: { uuid: employeeUuid },
          attributes: ['firstName', 'middleName', 'lastName'],
          transaction
        });

        const employeeName = employee
          ? `${employee.firstName} ${employee.middleName || ""} ${employee.lastName || ""}`.trim()
          : 'Unknown Employee';

        let historicalPayslips = [];

        for (let month = 0; month < 12; month++) {
          const monthStr = String(month + 1).padStart(2, '0');
          const monthDate = dayjs(`${filterYear}-${monthStr}-01`).startOf('month').toDate();
          const monthName = dayjs(`${filterYear}-${monthStr}-01`).format('MMMM YYYY');

          historicalPayslips.push({
            month: monthName,
            monthDate: monthDate,
            employeeUuid: employeeUuid,
            employeeName: employeeName,
            paidDays: 30,
            grossPay: 0,
            deductions: 0,
            earnings: [],
            deductionsList: [],
            taxes: 0,
            reimbursements: 0,
            netPay: 0,
            lopDays: 0,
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
                employeeUuid: employeeUuid,
                organizationUuid
              },
              transaction
            });

            if (payrunEmployee) {
              // Check if employee is skipped in PayRunRestriction for this payrun
              const payrunRestriction = await PayRunRestriction.findOne({
                where: {
                  payrunUuid: payrun.uuid,
                  employeeUuid: employeeUuid,
                  status: 'skipped'
                },
                transaction
              });

              // Skip this payslip if employee is marked as skipped for this payrun
              if (payrunRestriction) {
                continue;
              }

              // ===== BUILD EARNINGS ARRAY =====
              const basicMonthly = parseFloat(payrunEmployee.basic || 0);
              const hraMonthly = parseFloat(payrunEmployee.hraMonthly || 0);
              const dearnessAllowanceMonthly = parseFloat(payrunEmployee.dearnessAllowanceMonthly || 0);
              const conveyanceAllowanceMonthly = parseFloat(payrunEmployee.conveyanceAllowanceMonthly || 0);
              const childrenEducationAllowanceMonthly = parseFloat(payrunEmployee.childrenEducationAllowanceMonthly || 0);
              const hostelExpenditureAllowanceMonthly = parseFloat(payrunEmployee.hostelExpenditureAllowanceMonthly || 0);
              const transportAllowanceMonthly = parseFloat(payrunEmployee.transportAllowanceMonthly || 0);
              const helperAllowanceMonthly = parseFloat(payrunEmployee.helperAllowanceMonthly || 0);
              const travellingAllowanceMonthly = parseFloat(payrunEmployee.travellingAllowanceMonthly || 0);
              const uniformAllowanceMonthly = parseFloat(payrunEmployee.uniformAllowanceMonthly || 0);
              const dailyAllowanceMonthly = parseFloat(payrunEmployee.dailyAllowanceMonthly || 0);
              const cityCompensatoryAllowanceMonthly = parseFloat(payrunEmployee.cityCompensatoryAllowanceMonthly || 0);
              const overtimeAllowanceMonthly = parseFloat(payrunEmployee.overtimeAllowanceMonthly || 0);
              const telephoneAllowanceMonthly = parseFloat(payrunEmployee.telephoneAllowanceMonthly || 0);
              const fixedMedicalAllowanceMonthly = parseFloat(payrunEmployee.fixedMedicalAllowanceMonthly || 0);
              const projectAllowanceMonthly = parseFloat(payrunEmployee.projectAllowanceMonthly || 0);
              const foodAllowanceMonthly = parseFloat(payrunEmployee.foodAllowanceMonthly || 0);
              const holidayAllowanceMonthly = parseFloat(payrunEmployee.holidayAllowanceMonthly || 0);
              const entertainmentAllowanceMonthly = parseFloat(payrunEmployee.entertainmentAllowanceMonthly || 0);
              const foodCouponMonthly = parseFloat(payrunEmployee.foodCouponMonthly || 0);
              const researchAllowanceMonthly = parseFloat(payrunEmployee.researchAllowanceMonthly || 0);
              const booksAndPeriodicalsAllowanceMonthly = parseFloat(payrunEmployee.booksAndPeriodicalsAllowanceMonthly || 0);
              const fuelAllowanceMonthly = parseFloat(payrunEmployee.fuelAllowanceMonthly || 0);
              const driverAllowanceMonthly = parseFloat(payrunEmployee.driverAllowanceMonthly || 0);
              const leaveTravelAllowanceMonthly = parseFloat(payrunEmployee.leaveTravelAllowanceMonthly || 0);
              const vehicleMaintenanceAllowanceMonthly = parseFloat(payrunEmployee.vehicleMaintenanceAllowanceMonthly || 0);
              const telephoneAndInternetAllowanceMonthly = parseFloat(payrunEmployee.telephoneAndInternetAllowanceMonthly || 0);
              const shiftAllowanceMonthly = parseFloat(payrunEmployee.shiftAllowanceMonthly || 0);
              const fixedAllowanceMonthly = parseFloat(payrunEmployee.fixedAllowanceMonthly || 0);
              const bonus = parseFloat(payrunEmployee.bonus || 0);
              const commission = parseFloat(payrunEmployee.commission || 0);
              const leaveEncashment = parseFloat(payrunEmployee.leaveEncashment || 0);

              const earnings = [];
              if (basicMonthly > 0) earnings.push({ label: "Basic", amount: basicMonthly });
              if (hraMonthly > 0) earnings.push({ label: "House Rent Allowance", amount: hraMonthly });
              if (dearnessAllowanceMonthly > 0) earnings.push({ label: "Dearness Allowance", amount: dearnessAllowanceMonthly });
              if (conveyanceAllowanceMonthly > 0) earnings.push({ label: "Conveyance Allowance", amount: conveyanceAllowanceMonthly });
              if (childrenEducationAllowanceMonthly > 0) earnings.push({ label: "Children Education Allowance", amount: childrenEducationAllowanceMonthly });
              if (hostelExpenditureAllowanceMonthly > 0) earnings.push({ label: "Hostel Expenditure Allowance", amount: hostelExpenditureAllowanceMonthly });
              if (transportAllowanceMonthly > 0) earnings.push({ label: "Transport Allowance", amount: transportAllowanceMonthly });
              if (helperAllowanceMonthly > 0) earnings.push({ label: "Helper Allowance", amount: helperAllowanceMonthly });
              if (travellingAllowanceMonthly > 0) earnings.push({ label: "Travelling Allowance", amount: travellingAllowanceMonthly });
              if (uniformAllowanceMonthly > 0) earnings.push({ label: "Uniform Allowance", amount: uniformAllowanceMonthly });
              if (dailyAllowanceMonthly > 0) earnings.push({ label: "Daily Allowance", amount: dailyAllowanceMonthly });
              if (cityCompensatoryAllowanceMonthly > 0) earnings.push({ label: "City Compensatory Allowance", amount: cityCompensatoryAllowanceMonthly });
              if (overtimeAllowanceMonthly > 0) earnings.push({ label: "Overtime Allowance", amount: overtimeAllowanceMonthly });
              if (telephoneAllowanceMonthly > 0) earnings.push({ label: "Telephone Allowance", amount: telephoneAllowanceMonthly });
              if (fixedMedicalAllowanceMonthly > 0) earnings.push({ label: "Fixed Medical Allowance", amount: fixedMedicalAllowanceMonthly });
              if (projectAllowanceMonthly > 0) earnings.push({ label: "Project Allowance", amount: projectAllowanceMonthly });
              if (foodAllowanceMonthly > 0) earnings.push({ label: "Food Allowance", amount: foodAllowanceMonthly });
              if (holidayAllowanceMonthly > 0) earnings.push({ label: "Holiday Allowance", amount: holidayAllowanceMonthly });
              if (entertainmentAllowanceMonthly > 0) earnings.push({ label: "Entertainment Allowance", amount: entertainmentAllowanceMonthly });
              if (foodCouponMonthly > 0) earnings.push({ label: "Food Coupon", amount: foodCouponMonthly });
              if (researchAllowanceMonthly > 0) earnings.push({ label: "Research Allowance", amount: researchAllowanceMonthly });
              if (booksAndPeriodicalsAllowanceMonthly > 0) earnings.push({ label: "Books and Periodicals Allowance", amount: booksAndPeriodicalsAllowanceMonthly });
              if (fuelAllowanceMonthly > 0) earnings.push({ label: "Fuel Allowance", amount: fuelAllowanceMonthly });
              if (driverAllowanceMonthly > 0) earnings.push({ label: "Driver Allowance", amount: driverAllowanceMonthly });
              if (leaveTravelAllowanceMonthly > 0) earnings.push({ label: "Leave Travel Allowance", amount: leaveTravelAllowanceMonthly });
              if (vehicleMaintenanceAllowanceMonthly > 0) earnings.push({ label: "Vehicle Maintenance Allowance", amount: vehicleMaintenanceAllowanceMonthly });
              if (telephoneAndInternetAllowanceMonthly > 0) earnings.push({ label: "Telephone and Internet Allowance", amount: telephoneAndInternetAllowanceMonthly });
              if (shiftAllowanceMonthly > 0) earnings.push({ label: "Shift Allowance", amount: shiftAllowanceMonthly });
              if (fixedAllowanceMonthly > 0) earnings.push({ label: "Fixed Allowance", amount: fixedAllowanceMonthly });
              
              // ✅ Fetch Fixed Pay Custom Allowance earnings (monthly custom allowances)
              let customAllowanceTotal = 0;
              let basicCustomAllowanceTotal = 0;
              const dataSalaryDetailForCustomAllowance = await SalaryDetail.findOne({
                where: {
                  organizationUuid,
                  employeeUuid: employeeUuid
                },
                transaction
              });
              
              if (dataSalaryDetailForCustomAllowance) {
                const fixedPayComponents = await SalaryDetailComponent.findAll({
                  where: {
                    organizationUuid,
                    salaryDetailUuid: dataSalaryDetailForCustomAllowance.uuid,
                    type: "Custom Allowance",
                    payoutDate: null, // Fixed Pay tidak punya payoutDate
                    salaryComponentEarningUuid: { [Op.ne]: null }
                  },
                  include: [{
                    model: SalaryComponentEarning,
                    where: {
                      payType: "Fixed Pay",
                      isActive: true
                    },
                    attributes: ['uuid', 'earningName', 'nameInPayslip'],
                    required: true
                  }],
                  transaction
                });
                
                fixedPayComponents.forEach(comp => {
                  const amount = parseFloat(comp.amount) || 0;
                  const earningName = comp.SalaryComponentEarning?.earningName || comp.SalaryComponentEarning?.nameInPayslip || '';
                  
                  // ✅ Pisahkan berdasarkan earningName
                  if (earningName.toLowerCase().includes('basic')) {
                    basicCustomAllowanceTotal += amount;
                  } else {
                    customAllowanceTotal += amount;
                  }
                });
              }
              
              // ✅ Add Custom Allowance and Basic Custom Allowance to earnings
              if (customAllowanceTotal > 0) {
                earnings.push({ label: "Custom Allowance", amount: customAllowanceTotal });
              }
              if (basicCustomAllowanceTotal > 0) {
                earnings.push({ label: "Basic Custom Allowance", amount: basicCustomAllowanceTotal });
              }
              
              if (bonus > 0) earnings.push({ label: "Bonus", amount: bonus });
              if (commission > 0) earnings.push({ label: "Commission", amount: commission });
              if (leaveEncashment > 0) earnings.push({ label: "Leave Encashment", amount: leaveEncashment });

              // ✅ Fetch One-Time Earnings for this payrun
              let oneTimeEarningsTotal = 0;
              const dataSalaryDetailForOneTimeEarnings = await SalaryDetail.findOne({
                where: {
                  organizationUuid,
                  employeeUuid: employeeUuid
                },
                transaction
              });

              if (dataSalaryDetailForOneTimeEarnings && payrun.uuid) {
                // Fetch one-time earnings used in this payrun
                const oneTimeComponents = await SalaryDetailComponent.findAll({
                  where: {
                    organizationUuid,
                    salaryDetailUuid: dataSalaryDetailForOneTimeEarnings.uuid,
                    usedInPayrunUuid: payrun.uuid,
                    payoutDate: { [Op.ne]: null }
                  },
                  include: [{
                    model: SalaryComponentEarning,
                    attributes: ['uuid', 'earningName', 'nameInPayslip'],
                    required: false
                  }],
                  transaction
                });

                oneTimeComponents.forEach(comp => {
                  const amount = parseFloat(comp.amount) || 0;
                  if (amount > 0) {
                    const earningName = comp.SalaryComponentEarning?.nameInPayslip || 
                                       comp.SalaryComponentEarning?.earningName || 
                                       comp.type || 'One Time Earning';
                    oneTimeEarningsTotal += amount;
                    earnings.push({ 
                      label: earningName, 
                      amount: amount 
                    });
                  }
                });
              }

              // ✅ Fetch Variable Pay Custom Allowance for this payrun
              let variablePayEarningsTotal = 0;
              if (dataSalaryDetailForOneTimeEarnings && payrun.uuid) {
                const variablePayComponents = await SalaryDetailComponent.findAll({
                  where: {
                    organizationUuid,
                    salaryDetailUuid: dataSalaryDetailForOneTimeEarnings.uuid,
                    type: "Custom Allowance",
                    usedInPayrunUuid: payrun.uuid,
                    salaryComponentEarningUuid: { [Op.ne]: null }
                  },
                  include: [{
                    model: SalaryComponentEarning,
                    where: {
                      payType: "Variable Pay",
                      isActive: true
                    },
                    attributes: ['uuid', 'earningName', 'nameInPayslip'],
                    required: true
                  }],
                  transaction
                });

                variablePayComponents.forEach(comp => {
                  const amount = parseFloat(comp.amount) || 0;
                  if (amount > 0) {
                    const earningName = comp.SalaryComponentEarning?.earningName || 
                                       comp.SalaryComponentEarning?.nameInPayslip || 
                                       'Variable Pay';
                    variablePayEarningsTotal += amount;
                    earnings.push({ 
                      label: earningName, 
                      amount: amount 
                    });
                  }
                });
              }

              // ✅ Fetch Reimbursements for this payrun month
              let reimbursementsTotal = 0;
              const paymentDateForReimb = payrun.paymentDate;
              const payrunMonthForReimb = dayjs(paymentDateForReimb);
              const startOfPayrunMonth = payrunMonthForReimb.startOf("month").toDate();
              const endOfPayrunMonth = payrunMonthForReimb.endOf("month").toDate();
              
              const dataReimbursement = await ReimbursementEmployeePortal.findAll({
                where: { 
                  employeeUuid: employeeUuid, 
                  organizationUuid, 
                  status: 'approve',
                  claimDate: {
                    [Op.between]: [startOfPayrunMonth, endOfPayrunMonth]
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

              dataReimbursement.forEach(reimbursement => {
                const approvedAmount = parseFloat(reimbursement.approvedAmount) || 0;
                if (approvedAmount > 0) {
                  reimbursementsTotal += approvedAmount;
                  earnings.push({
                    label: `Reimbursements (${reimbursement.claimNumber})`,
                    amount: approvedAmount
                  });
                }
              });

              const grossPay =
                basicMonthly + hraMonthly + dearnessAllowanceMonthly + conveyanceAllowanceMonthly +
                childrenEducationAllowanceMonthly + hostelExpenditureAllowanceMonthly + transportAllowanceMonthly +
                helperAllowanceMonthly + travellingAllowanceMonthly + uniformAllowanceMonthly + dailyAllowanceMonthly +
                cityCompensatoryAllowanceMonthly + overtimeAllowanceMonthly + telephoneAllowanceMonthly +
                fixedMedicalAllowanceMonthly + projectAllowanceMonthly + foodAllowanceMonthly + holidayAllowanceMonthly +
                entertainmentAllowanceMonthly + foodCouponMonthly + researchAllowanceMonthly +
                booksAndPeriodicalsAllowanceMonthly + fuelAllowanceMonthly + driverAllowanceMonthly +
                leaveTravelAllowanceMonthly + vehicleMaintenanceAllowanceMonthly + telephoneAndInternetAllowanceMonthly +
                shiftAllowanceMonthly + fixedAllowanceMonthly + customAllowanceTotal + basicCustomAllowanceTotal + 
                bonus + commission + leaveEncashment + oneTimeEarningsTotal + variablePayEarningsTotal + reimbursementsTotal;

              // ===== BUILD DEDUCTIONS ARRAY =====
              const totalEmployeeMonthly = parseFloat(payrunEmployee.totalEmployeeMonthly || 0);
              const totalEmployerMonthly = parseFloat(payrunEmployee.totalEmployerMonthly || 0);
              const admin = parseFloat(payrunEmployee.admin || 0);

              const deductionsList = [];
              if (totalEmployeeMonthly > 0) deductionsList.push({ label: "Employee Contribution", amount: totalEmployeeMonthly });
              if (totalEmployerMonthly > 0) deductionsList.push({ label: "Employer Contribution", amount: totalEmployerMonthly });
              if (admin > 0) deductionsList.push({ label: "Admin Fees", amount: admin });

              const findLoanPay = await LoanPayment.findAll({
                where: {
                  payrunUuid: payrun.uuid,
                  employeeUuid: employeeUuid,
                },
                include: [
                  { 
                    model: Loan,
                    include: [
                      { model: LoanName }
                    ],
                  }
                ],
                transaction,
              });

              findLoanPay.forEach((item) => {
                deductionsList.push({
                  label: item.Loan?.LoanName?.name || 'Unknown Loan',
                  amount: parseFloat(item.amount) || item.amount,
                });
              });

              // ✅ Total Deductions = only loans (exclude SPK)
              // SPK (Employee Contribution, Employer Contribution, Admin Fees) are shown in deductionsList but not included in Total Deductions
              const deductions = findLoanPay.reduce((total, item) => {
                return total + (parseFloat(item.amount) || 0);
              }, 0);
              const netPay = parseFloat(payrunEmployee.netPayMonthly || 0);
              const taxes = parseFloat(payrunEmployee.totalTaxMonthly || 0);
              const lopDays = parseInt(payrunEmployee.lopDays || 0);
              const paidDays = parseFloat(payrunEmployee.paidDay || 30);
              
              // ✅ Use absent override from database if available, otherwise calculate
              let absentDays = null;
              if (payrunEmployee.absent !== null && payrunEmployee.absent !== undefined) {
                // Use the override value from database
                absentDays = parseFloat(payrunEmployee.absent);
              } else {
                // Calculate absentDays: absent = totalBaseDays - Paid Days
                const paymentDate = payrun.paymentDate;
                const paymentMonth = dayjs(paymentDate);
                
                let totalBaseDays = 30; // default
                if (dataPaySchedule?.salaryCalculation === "organization" && dataPaySchedule?.orgWorkingDays) {
                  totalBaseDays = dataPaySchedule.orgWorkingDays;
                } else {
                  totalBaseDays = paymentMonth.daysInMonth();
                }
                
                // absent = totalBaseDays - Paid Days
                // paidDays is already the paid days (after LOP deduction if any)
                absentDays = Math.max(0, totalBaseDays - paidDays);
              }

              const payrunMonth = dayjs(payrun.paymentDate).month();
              const monthIndex = historicalPayslips.findIndex(item =>
                dayjs(item.monthDate).month() === payrunMonth
              );

              if (monthIndex !== -1) {
                historicalPayslips[monthIndex] = {
                  ...historicalPayslips[monthIndex],
                  month: dayjs(payrun.paymentDate).format('MMMM YYYY'),
                  monthDate: payrun.paymentDate,
                  earnings,
                  grossPay,
                  deductions,
                  deductionsList,
                  taxes,
                  reimbursements: 0,
                  netPay,
                  paidDays: Math.round(paidDays),
                  lopDays,
                  absentDays,
                  payrunUuid: payrun.uuid,
                  payrunStatus: payrun.status,
                  hasPayslip: true,
                  hasTaxWorksheet: taxes > 0,
                  payrunRecordPayments: payrun.PayrunRecordPayment || {}
                };
              }
            }
          }
        } else {
          const dataSalaryDetailEmployee = await SalaryDetail.findOne({
            where: {
              organizationUuid,
              employeeUuid: employeeUuid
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

            // Remove this section - don't populate payslips from salary detail if no payrun exists
            // Payslips should only be shown when there's an actual payrun created (status: draft, paymentDue, or paid)
            // historicalPayslips = historicalPayslips.map(item => ({
            //   ...item,
            //   earnings: [],
            //   grossPay: grossMonthly,
            //   deductionsList: [],
            //   reimbursements: reimbursementsMonthly,
            //   netPay: netMonthly,
            //   hasPayslip: true,
            //   payrunRecordPayments: {}
            // }));
          }
        }

        await transaction.commit();

        // Filter historicalPayslips to only show payslips that have payrun (payrunUuid !== null) and status is 'paid'
        const filteredHistoricalPayslips = historicalPayslips.filter(payslip => 
          payslip.payrunUuid !== null && payslip.payrunStatus === 'paid'
        );

        const totalGross = filteredHistoricalPayslips.reduce((sum, i) => sum + i.grossPay, 0);
        const totalNet = filteredHistoricalPayslips.reduce((sum, i) => sum + i.netPay, 0);
        const totalDeductions = filteredHistoricalPayslips.reduce((sum, i) => sum + i.deductions, 0);
        const totalReimbursements = filteredHistoricalPayslips.reduce((sum, i) => sum + i.reimbursements, 0);
        const totalTaxes = filteredHistoricalPayslips.reduce((sum, i) => sum + i.taxes, 0);

        return {
          dataPaySchedule,
          historicalPayslips: filteredHistoricalPayslips,
          totalNetMonthly: totalNet,
          totalGrossMonthly: totalGross,
          totalTaxesMonthly: totalTaxes,
          totalDeductionsMonthly: totalDeductions,
          totalReimbursementsMonthly: totalReimbursements,
          countRecords: filteredHistoricalPayslips.length,
          listEmployees: filteredHistoricalPayslips
        };
      }
      else if (uuid) {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Payslips',
          'View'
        );

        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        }

        const filterYear = year ? parseInt(year) : dayjs().year();
        const dateFilter = {
          paymentDate: {
            [Op.between]: [
              dayjs(`${filterYear}-01-01`).startOf('day').toDate(),
              dayjs(`${filterYear}-12-31`).endOf('day').toDate()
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
              model: PayrunRecordPayment
            }
          ],
          attributes: ['uuid', 'status', 'paymentDate', 'createdAt'],
          order: [['paymentDate', 'DESC']],
          transaction
        });

        const dataPaySchedule = await PaySchedule.findOne({
          where: { organizationUuid },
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
          const monthStr = String(month + 1).padStart(2, '0');
          const monthDate = dayjs(`${filterYear}-${monthStr}-01`).startOf('month').toDate();
          const monthName = dayjs(`${filterYear}-${monthStr}-01`).format('MMMM YYYY');

          historicalPayslips.push({
            month: monthName,
            monthDate: monthDate,
            employeeUuid: uuid,
            employeeName: employeeName,
            paidDays: 30,
            grossPay: 0,
            deductions: 0,
            earnings: [],
            deductionsList: [],
            taxes: 0,
            reimbursements: 0,
            netPay: 0,
            lopDays: 0,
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
              // ✅ Fetch nameInPayslip for monthly allowances from SalaryComponentEarning
              const monthlyAllowanceNames = {};
              const fieldToEarningTypeMap = {
                'hraMonthly': 'House Rent Allowance',
                'dearnessAllowanceMonthly': 'Dearness Allowance',
                'conveyanceAllowanceMonthly': 'Conveyance Allowance',
                'childrenEducationAllowanceMonthly': 'Children Education Allowance',
                'hostelExpenditureAllowanceMonthly': 'Hostel Expenditure Allowance',
                'transportAllowanceMonthly': 'Transport Allowance',
                'helperAllowanceMonthly': 'Helper Allowance',
                'travellingAllowanceMonthly': 'Travelling Allowance',
                'uniformAllowanceMonthly': 'Uniform Allowance',
                'dailyAllowanceMonthly': 'Daily Allowance',
                'cityCompensatoryAllowanceMonthly': 'City Compensatory Allowance',
                'overtimeAllowanceMonthly': 'Overtime Allowance',
                'telephoneAllowanceMonthly': 'Telephone Allowance',
                'fixedMedicalAllowanceMonthly': 'Fixed Medical Allowance',
                'projectAllowanceMonthly': 'Project Allowance',
                'foodAllowanceMonthly': 'Food Allowance',
                'holidayAllowanceMonthly': 'Holiday Allowance',
                'entertainmentAllowanceMonthly': 'Entertainment Allowance',
                'foodCouponMonthly': 'Food Coupon',
                'researchAllowanceMonthly': 'Research Allowance',
                'booksAndPeriodicalsAllowanceMonthly': 'Books And Periodicals Allowance',
                'fuelAllowanceMonthly': 'Fuel Allowance',
                'driverAllowanceMonthly': 'Driver Allowance',
                'leaveTravelAllowanceMonthly': 'Leave Travel Allowance',
                'vehicleMaintenanceAllowanceMonthly': 'Vehicle Maintenance Allowance',
                'telephoneAndInternetAllowanceMonthly': 'Telephone And Internet Allowance',
                'shiftAllowanceMonthly': 'Shift Allowance',
                'fixedAllowanceMonthly': 'Fixed Allowance'
              };

              // Fetch all relevant SalaryComponentEarning records
              const earningTypes = Object.values(fieldToEarningTypeMap);
              const monthlyEarnings = await SalaryComponentEarning.findAll({
                where: {
                  organizationUuid,
                  earningType: { [Op.in]: earningTypes },
                  isActive: true
                },
                attributes: ['earningType', 'nameInPayslip', 'earningName'],
                transaction
              });

              // Create mapping: fieldName -> nameInPayslip (for payslip template)
              const monthlyAllowanceEarningNames = {}; // For form display (earningName)
              Object.entries(fieldToEarningTypeMap).forEach(([fieldName, earningType]) => {
                const earning = monthlyEarnings.find(e => e.earningType === earningType);
                if (earning) {
                  monthlyAllowanceNames[fieldName] = earning.nameInPayslip || earning.earningName || null;
                  monthlyAllowanceEarningNames[fieldName] = earning.earningName || earning.nameInPayslip || null;
                }
              });

              // ===== BUILD EARNINGS ARRAY =====
              const basicMonthly = parseFloat(payrunEmployee.basic || 0);
              const hraMonthly = parseFloat(payrunEmployee.hraMonthly || 0);
              const dearnessAllowanceMonthly = parseFloat(payrunEmployee.dearnessAllowanceMonthly || 0);
              const conveyanceAllowanceMonthly = parseFloat(payrunEmployee.conveyanceAllowanceMonthly || 0);
              const childrenEducationAllowanceMonthly = parseFloat(payrunEmployee.childrenEducationAllowanceMonthly || 0);
              const hostelExpenditureAllowanceMonthly = parseFloat(payrunEmployee.hostelExpenditureAllowanceMonthly || 0);
              const transportAllowanceMonthly = parseFloat(payrunEmployee.transportAllowanceMonthly || 0);
              const helperAllowanceMonthly = parseFloat(payrunEmployee.helperAllowanceMonthly || 0);
              const travellingAllowanceMonthly = parseFloat(payrunEmployee.travellingAllowanceMonthly || 0);
              const uniformAllowanceMonthly = parseFloat(payrunEmployee.uniformAllowanceMonthly || 0);
              const dailyAllowanceMonthly = parseFloat(payrunEmployee.dailyAllowanceMonthly || 0);
              const cityCompensatoryAllowanceMonthly = parseFloat(payrunEmployee.cityCompensatoryAllowanceMonthly || 0);
              const overtimeAllowanceMonthly = parseFloat(payrunEmployee.overtimeAllowanceMonthly || 0);
              const telephoneAllowanceMonthly = parseFloat(payrunEmployee.telephoneAllowanceMonthly || 0);
              const fixedMedicalAllowanceMonthly = parseFloat(payrunEmployee.fixedMedicalAllowanceMonthly || 0);
              const projectAllowanceMonthly = parseFloat(payrunEmployee.projectAllowanceMonthly || 0);
              const foodAllowanceMonthly = parseFloat(payrunEmployee.foodAllowanceMonthly || 0);
              const holidayAllowanceMonthly = parseFloat(payrunEmployee.holidayAllowanceMonthly || 0);
              const entertainmentAllowanceMonthly = parseFloat(payrunEmployee.entertainmentAllowanceMonthly || 0);
              const foodCouponMonthly = parseFloat(payrunEmployee.foodCouponMonthly || 0);
              const researchAllowanceMonthly = parseFloat(payrunEmployee.researchAllowanceMonthly || 0);
              const booksAndPeriodicalsAllowanceMonthly = parseFloat(payrunEmployee.booksAndPeriodicalsAllowanceMonthly || 0);
              const fuelAllowanceMonthly = parseFloat(payrunEmployee.fuelAllowanceMonthly || 0);
              const driverAllowanceMonthly = parseFloat(payrunEmployee.driverAllowanceMonthly || 0);
              const leaveTravelAllowanceMonthly = parseFloat(payrunEmployee.leaveTravelAllowanceMonthly || 0);
              const vehicleMaintenanceAllowanceMonthly = parseFloat(payrunEmployee.vehicleMaintenanceAllowanceMonthly || 0);
              const telephoneAndInternetAllowanceMonthly = parseFloat(payrunEmployee.telephoneAndInternetAllowanceMonthly || 0);
              const shiftAllowanceMonthly = parseFloat(payrunEmployee.shiftAllowanceMonthly || 0);
              const fixedAllowanceMonthly = parseFloat(payrunEmployee.fixedAllowanceMonthly || 0);
              const bonus = parseFloat(payrunEmployee.bonus || 0);
              const commission = parseFloat(payrunEmployee.commission || 0);
              const leaveEncashment = parseFloat(payrunEmployee.leaveEncashment || 0);

              const earnings = [];
              if (basicMonthly > 0) earnings.push({ label: "Basic", amount: basicMonthly });
              if (hraMonthly > 0) earnings.push({ label: monthlyAllowanceNames.hraMonthly || "House Rent Allowance", amount: hraMonthly });
              if (dearnessAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.dearnessAllowanceMonthly || "Dearness Allowance", amount: dearnessAllowanceMonthly });
              if (conveyanceAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.conveyanceAllowanceMonthly || "Conveyance Allowance", amount: conveyanceAllowanceMonthly });
              if (childrenEducationAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.childrenEducationAllowanceMonthly || "Children Education Allowance", amount: childrenEducationAllowanceMonthly });
              if (hostelExpenditureAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.hostelExpenditureAllowanceMonthly || "Hostel Expenditure Allowance", amount: hostelExpenditureAllowanceMonthly });
              if (transportAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.transportAllowanceMonthly || "Transport Allowance", amount: transportAllowanceMonthly });
              if (helperAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.helperAllowanceMonthly || "Helper Allowance", amount: helperAllowanceMonthly });
              if (travellingAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.travellingAllowanceMonthly || "Travelling Allowance", amount: travellingAllowanceMonthly });
              if (uniformAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.uniformAllowanceMonthly || "Uniform Allowance", amount: uniformAllowanceMonthly });
              if (dailyAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.dailyAllowanceMonthly || "Daily Allowance", amount: dailyAllowanceMonthly });
              if (cityCompensatoryAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.cityCompensatoryAllowanceMonthly || "City Compensatory Allowance", amount: cityCompensatoryAllowanceMonthly });
              if (overtimeAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.overtimeAllowanceMonthly || "Overtime Allowance", amount: overtimeAllowanceMonthly });
              if (telephoneAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.telephoneAllowanceMonthly || "Telephone Allowance", amount: telephoneAllowanceMonthly });
              if (fixedMedicalAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.fixedMedicalAllowanceMonthly || "Fixed Medical Allowance", amount: fixedMedicalAllowanceMonthly });
              if (projectAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.projectAllowanceMonthly || "Project Allowance", amount: projectAllowanceMonthly });
              if (foodAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.foodAllowanceMonthly || "Food Allowance", amount: foodAllowanceMonthly });
              if (holidayAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.holidayAllowanceMonthly || "Holiday Allowance", amount: holidayAllowanceMonthly });
              if (entertainmentAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.entertainmentAllowanceMonthly || "Entertainment Allowance", amount: entertainmentAllowanceMonthly });
              if (foodCouponMonthly > 0) earnings.push({ label: monthlyAllowanceNames.foodCouponMonthly || "Food Coupon", amount: foodCouponMonthly });
              if (researchAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.researchAllowanceMonthly || "Research Allowance", amount: researchAllowanceMonthly });
              if (booksAndPeriodicalsAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.booksAndPeriodicalsAllowanceMonthly || "Books and Periodicals Allowance", amount: booksAndPeriodicalsAllowanceMonthly });
              if (fuelAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.fuelAllowanceMonthly || "Fuel Allowance", amount: fuelAllowanceMonthly });
              if (driverAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.driverAllowanceMonthly || "Driver Allowance", amount: driverAllowanceMonthly });
              if (leaveTravelAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.leaveTravelAllowanceMonthly || "Leave Travel Allowance", amount: leaveTravelAllowanceMonthly });
              if (vehicleMaintenanceAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.vehicleMaintenanceAllowanceMonthly || "Vehicle Maintenance Allowance", amount: vehicleMaintenanceAllowanceMonthly });
              if (telephoneAndInternetAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.telephoneAndInternetAllowanceMonthly || "Telephone and Internet Allowance", amount: telephoneAndInternetAllowanceMonthly });
              if (shiftAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.shiftAllowanceMonthly || "Shift Allowance", amount: shiftAllowanceMonthly });
              if (fixedAllowanceMonthly > 0) earnings.push({ label: monthlyAllowanceNames.fixedAllowanceMonthly || "Fixed Allowance", amount: fixedAllowanceMonthly });
              
              // ✅ Fetch Fixed Pay Custom Allowance earnings (monthly custom allowances)
              let customAllowanceTotal = 0;
              let basicCustomAllowanceTotal = 0;
              const dataSalaryDetailForCustomAllowance = await SalaryDetail.findOne({
                where: {
                  organizationUuid,
                  employeeUuid: uuid
                },
                transaction
              });
              
              if (dataSalaryDetailForCustomAllowance) {
                const fixedPayComponents = await SalaryDetailComponent.findAll({
                  where: {
                    organizationUuid,
                    salaryDetailUuid: dataSalaryDetailForCustomAllowance.uuid,
                    type: "Custom Allowance",
                    payoutDate: null, // Fixed Pay tidak punya payoutDate
                    salaryComponentEarningUuid: { [Op.ne]: null }
                  },
                  include: [{
                    model: SalaryComponentEarning,
                    where: {
                      payType: "Fixed Pay",
                      isActive: true
                    },
                    attributes: ['uuid', 'earningName', 'nameInPayslip'],
                    required: true
                  }],
                  transaction
                });
                
                fixedPayComponents.forEach(comp => {
                  const amount = parseFloat(comp.amount) || 0;
                  const earningName = comp.SalaryComponentEarning?.earningName || comp.SalaryComponentEarning?.nameInPayslip || '';
                  
                  // ✅ Pisahkan berdasarkan earningName
                  if (earningName.toLowerCase().includes('basic')) {
                    basicCustomAllowanceTotal += amount;
                  } else {
                    customAllowanceTotal += amount;
                  }
                });
              }
              
              // ✅ Add Custom Allowance and Basic Custom Allowance to earnings
              if (customAllowanceTotal > 0) {
                earnings.push({ label: "Custom Allowance", amount: customAllowanceTotal });
              }
              if (basicCustomAllowanceTotal > 0) {
                earnings.push({ label: "Basic Custom Allowance", amount: basicCustomAllowanceTotal });
              }
              
              if (bonus > 0) earnings.push({ label: "Bonus", amount: bonus });
              if (commission > 0) earnings.push({ label: "Commission", amount: commission });
              if (leaveEncashment > 0) earnings.push({ label: "Leave Encashment", amount: leaveEncashment });

              // ✅ Fetch One-Time Earnings for this payrun
              let oneTimeEarningsTotal = 0;
              const dataSalaryDetailForOneTimeEarnings = await SalaryDetail.findOne({
                where: {
                  organizationUuid,
                  employeeUuid: uuid
                },
                transaction
              });

              if (dataSalaryDetailForOneTimeEarnings && payrun.uuid) {
                // Fetch one-time earnings used in this payrun
                const oneTimeComponents = await SalaryDetailComponent.findAll({
                  where: {
                    organizationUuid,
                    salaryDetailUuid: dataSalaryDetailForOneTimeEarnings.uuid,
                    usedInPayrunUuid: payrun.uuid,
                    payoutDate: { [Op.ne]: null }
                  },
                  include: [{
                    model: SalaryComponentEarning,
                    attributes: ['uuid', 'earningName', 'nameInPayslip'],
                    required: false
                  }],
                  transaction
                });

                oneTimeComponents.forEach(comp => {
                  const amount = parseFloat(comp.amount) || 0;
                  if (amount > 0) {
                    const earningName = comp.SalaryComponentEarning?.nameInPayslip || 
                                       comp.SalaryComponentEarning?.earningName || 
                                       comp.type || 'One Time Earning';
                    oneTimeEarningsTotal += amount;
                    earnings.push({ 
                      label: earningName, 
                      amount: amount 
                    });
                  }
                });
              }

              // ✅ Fetch Variable Pay Custom Allowance for this payrun
              let variablePayEarningsTotal = 0;
              if (dataSalaryDetailForOneTimeEarnings && payrun.uuid) {
                const variablePayComponents = await SalaryDetailComponent.findAll({
                  where: {
                    organizationUuid,
                    salaryDetailUuid: dataSalaryDetailForOneTimeEarnings.uuid,
                    type: "Custom Allowance",
                    usedInPayrunUuid: payrun.uuid,
                    salaryComponentEarningUuid: { [Op.ne]: null }
                  },
                  include: [{
                    model: SalaryComponentEarning,
                    where: {
                      payType: "Variable Pay",
                      isActive: true
                    },
                    attributes: ['uuid', 'earningName', 'nameInPayslip'],
                    required: true
                  }],
                  transaction
                });

                variablePayComponents.forEach(comp => {
                  const amount = parseFloat(comp.amount) || 0;
                  if (amount > 0) {
                    const earningName = comp.SalaryComponentEarning?.earningName || 
                                       comp.SalaryComponentEarning?.nameInPayslip || 
                                       'Variable Pay';
                    variablePayEarningsTotal += amount;
                    earnings.push({ 
                      label: earningName, 
                      amount: amount 
                    });
                  }
                });
              }

              // ✅ Fetch Reimbursements for this payrun month
              let reimbursementsTotal2 = 0;
              const paymentDate2 = payrun.paymentDate;
              const payrunMonth2 = dayjs(paymentDate2);
              const startOfPayrunMonth2 = payrunMonth2.startOf("month").toDate();
              const endOfPayrunMonth2 = payrunMonth2.endOf("month").toDate();
              
              const dataReimbursement2 = await ReimbursementEmployeePortal.findAll({
                where: { 
                  employeeUuid: uuid, 
                  organizationUuid, 
                  status: 'approve',
                  claimDate: {
                    [Op.between]: [startOfPayrunMonth2, endOfPayrunMonth2]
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

              dataReimbursement2.forEach(reimbursement => {
                const approvedAmount = parseFloat(reimbursement.approvedAmount) || 0;
                if (approvedAmount > 0) {
                  reimbursementsTotal2 += approvedAmount;
                  earnings.push({
                    label: `Reimbursements (${reimbursement.claimNumber})`,
                    amount: approvedAmount
                  });
                }
              });

              const grossPay =
                basicMonthly + hraMonthly + dearnessAllowanceMonthly + conveyanceAllowanceMonthly +
                childrenEducationAllowanceMonthly + hostelExpenditureAllowanceMonthly + transportAllowanceMonthly +
                helperAllowanceMonthly + travellingAllowanceMonthly + uniformAllowanceMonthly + dailyAllowanceMonthly +
                cityCompensatoryAllowanceMonthly + overtimeAllowanceMonthly + telephoneAllowanceMonthly +
                fixedMedicalAllowanceMonthly + projectAllowanceMonthly + foodAllowanceMonthly + holidayAllowanceMonthly +
                entertainmentAllowanceMonthly + foodCouponMonthly + researchAllowanceMonthly +
                booksAndPeriodicalsAllowanceMonthly + fuelAllowanceMonthly + driverAllowanceMonthly +
                leaveTravelAllowanceMonthly + vehicleMaintenanceAllowanceMonthly + telephoneAndInternetAllowanceMonthly +
                shiftAllowanceMonthly + fixedAllowanceMonthly + customAllowanceTotal + basicCustomAllowanceTotal + 
                bonus + commission + leaveEncashment + oneTimeEarningsTotal + variablePayEarningsTotal + reimbursementsTotal2;

              // ===== BUILD DEDUCTIONS ARRAY =====
              const totalEmployeeMonthly = parseFloat(payrunEmployee.totalEmployeeMonthly || 0);
              const totalEmployerMonthly = parseFloat(payrunEmployee.totalEmployerMonthly || 0);
              const admin = parseFloat(payrunEmployee.admin || 0);

              const deductionsList = [];
              if (totalEmployeeMonthly > 0) deductionsList.push({ label: "Employee Contribution", amount: totalEmployeeMonthly });
              if (totalEmployerMonthly > 0) deductionsList.push({ label: "Employer Contribution", amount: totalEmployerMonthly });
              if (admin > 0) deductionsList.push({ label: "Admin Fees", amount: admin });

              const startOfMonth = dayjs().startOf("month").toDate();
              const endOfMonth = dayjs().endOf("month").toDate();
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

              dataReimbursement.forEach(reimbursement => {
                const approvedAmount = parseFloat(reimbursement.approvedAmount) || 0;
                if (approvedAmount > 0) {
                  earnings.push({
                    amount: approvedAmount,
                    label: `${reimbursement?.bills?.[0]?.componentData?.nameIn || 'Component'} (${reimbursement?.claimNumber})`,
                  });
                }
              });

              const findLoanPay = await LoanPayment.findAll({
                where: {
                  payrunUuid: payrun.uuid,
                  employeeUuid: uuid,
                },
                include: [
                  { 
                    model: Loan,
                    include: [
                      { model: LoanName }
                    ],
                  }
                ],
                transaction,
              });

              // Loop dan format datanya
              findLoanPay.forEach((item) => {
                deductionsList.push({
                  label: item.Loan?.LoanName?.name || 'Unknown Loan', // atau field yang benar
                  amount: parseFloat(item.amount) || item.amount,
                });
              });

              // ✅ Total Deductions = only loans (exclude SPK)
              // SPK (Employee Contribution, Employer Contribution, Admin Fees) are shown in deductionsList but not included in Total Deductions
              const deductions = findLoanPay.reduce((total, item) => {
                return total + (parseFloat(item.amount) || 0);
              }, 0);
              const netPay = parseFloat(payrunEmployee.netPayMonthly || 0);
              const taxes = parseFloat(payrunEmployee.totalTaxMonthly || 0);
              const lopDays = parseInt(payrunEmployee.lopDays || 0);
              const paidDays = parseFloat(payrunEmployee.paidDay || 30);
              
              // ✅ Use absent override from database if available, otherwise calculate
              let absentDays = null;
              if (payrunEmployee.absent !== null && payrunEmployee.absent !== undefined) {
                // Use the override value from database
                absentDays = parseFloat(payrunEmployee.absent);
              } else {
                // Calculate absentDays: absent = totalBaseDays - Paid Days
                const paymentDate = payrun.paymentDate;
                const paymentMonth = dayjs(paymentDate);
                
                let totalBaseDays = 30; // default
                if (dataPaySchedule?.salaryCalculation === "organization" && dataPaySchedule?.orgWorkingDays) {
                  totalBaseDays = dataPaySchedule.orgWorkingDays;
                } else {
                  totalBaseDays = paymentMonth.daysInMonth();
                }
                
                // absent = totalBaseDays - Paid Days
                // paidDays is already the paid days (after LOP deduction if any)
                absentDays = Math.max(0, totalBaseDays - paidDays);
              }

              const payrunMonth = dayjs(payrun.paymentDate).month();
              const monthIndex = historicalPayslips.findIndex(item =>
                dayjs(item.monthDate).month() === payrunMonth
              );

              if (monthIndex !== -1) {
                historicalPayslips[monthIndex] = {
                  ...historicalPayslips[monthIndex],
                  month: dayjs(payrun.paymentDate).format('MMMM YYYY'),
                  monthDate: payrun.paymentDate,
                  earnings,
                  grossPay,
                  deductions,
                  deductionsList,
                  taxes,
                  reimbursements: 0,
                  netPay,
                  paidDays: Math.round(paidDays),
                  lopDays,
                  absentDays,
                  payrunUuid: payrun.uuid,
                  payrunStatus: payrun.status,
                  hasPayslip: true,
                  hasTaxWorksheet: taxes > 0,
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
              earnings: [],
              grossPay: grossMonthly,
              deductionsList: [],
              reimbursements: reimbursementsMonthly,
              netPay: netMonthly,
              hasPayslip: true,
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
        
        // Get PaySchedule first to determine which month to search
        const dataPaySchedule = await PaySchedule.findOne({
          where: { organizationUuid },
          transaction
        });

        // ✅ Parse startMonth untuk menentukan bulan fetch data (attendance, loan, reimbursement, dll)
        // startMonth format: "November-2025" (monthName-year)
        let payrunMonth;
        let monthStart, monthEnd;
        
        if (dataPaySchedule?.startMonth) {
          // Parse startMonth: "November-2025" -> November 2025
          const [monthName, year] = dataPaySchedule.startMonth.split('-');
          const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                             'July', 'August', 'September', 'October', 'November', 'December'];
          const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
          
          if (monthIndex !== -1 && year) {
            // Create date from startMonth (use day 1 of that month)
            payrunMonth = dayjs(`${year}-${String(monthIndex + 1).padStart(2, '0')}-01`);
            monthStart = payrunMonth.startOf('month').toDate();
            monthEnd = payrunMonth.endOf('month').toDate();
          } else {
            // Fallback: use current month if parsing fails
            payrunMonth = dayjs();
            monthStart = payrunMonth.startOf('month').toDate();
            monthEnd = payrunMonth.endOf('month').toDate();
          }
        } else if (dataPaySchedule?.payDate) {
          // Fallback: use payDate if startMonth not available
          payrunMonth = dayjs(dataPaySchedule.payDate);
          monthStart = payrunMonth.startOf('month').toDate();
          monthEnd = payrunMonth.endOf('month').toDate();
        } else {
          // Final fallback: use current month
          payrunMonth = dayjs();
          monthStart = payrunMonth.startOf('month').toDate();
          monthEnd = payrunMonth.endOf('month').toDate();
        }
        
        // ✅ payDate digunakan untuk checkPayrun query (mencari payrun yang sudah ada)
        // payDate = 2025-12-05 (Desember) → payrun disimpan dengan paymentDate ini
        // Tapi data fetch tetap dari startMonth (payrunMonth) untuk calculations
        let checkPayrunMonthStart, checkPayrunMonthEnd;
        if (dataPaySchedule?.payDate) {
          const payDate = dayjs(dataPaySchedule.payDate);
          checkPayrunMonthStart = payDate.startOf('month').toDate();
          checkPayrunMonthEnd = payDate.endOf('month').toDate();
        } else {
          // Fallback: use current month
          const payDate = dayjs();
          checkPayrunMonthStart = payDate.startOf('month').toDate();
          checkPayrunMonthEnd = payDate.endOf('month').toDate();
        }

        const checkPayrun = await Payrun.findOne({
          where: {
            organizationUuid,
            paymentDate: {
              [Op.between]: [checkPayrunMonthStart, checkPayrunMonthEnd] // ✅ Gunakan payDate untuk query checkPayrun
            }
          },
          attributes: ['uuid', 'status', 'paymentDate'],
          order: [['createdAt', 'DESC']],
          transaction
        });

        // ✅ FIX: Jika tidak menemukan payrun di bulan payDate, cari payrun terbaru yang belum paid
        // Ini untuk handle case: payrun baru dibuat di bulan berikutnya (setelah next month logic)
        let finalCheckPayrun = checkPayrun;
        let finalPayrunMonth = payrunMonth;
        let finalMonthStart = monthStart;
        let finalMonthEnd = monthEnd;
        let finalCheckPayrunMonthStart = checkPayrunMonthStart;
        let finalCheckPayrunMonthEnd = checkPayrunMonthEnd;
        
        
        if (!checkPayrun) {
          // Cari payrun terbaru yang belum paid (bisa di bulan manapun)
          const latestDraftPayrun = await Payrun.findOne({
            where: {
              organizationUuid,
              status: {
                [Op.in]: ['draft', 'paymentDue'] // Hanya ambil yang belum paid
              }
            },
            attributes: ['uuid', 'status', 'paymentDate'],
            order: [['createdAt', 'DESC']],
            transaction
          });
          
          if (latestDraftPayrun) {
            // ✅ FIX: Gunakan startMonth dari PaySchedule untuk determine bulan fetch data
            // paymentDate dari payrun bisa di bulan berikutnya (untuk payment), tapi data fetch tetap dari startMonth
            finalCheckPayrun = latestDraftPayrun;
            
            // Gunakan startMonth untuk finalPayrunMonth (data fetching)
            if (dataPaySchedule?.startMonth) {
              const [monthName, year] = dataPaySchedule.startMonth.split('-');
              const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                                 'July', 'August', 'September', 'October', 'November', 'December'];
              const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
              
              if (monthIndex !== -1 && year) {
                // Parse startMonth untuk mendapatkan finalPayrunMonth
                finalPayrunMonth = dayjs(`${year}-${String(monthIndex + 1).padStart(2, '0')}-01`);
                finalMonthStart = finalPayrunMonth.startOf('month').toDate();
                finalMonthEnd = finalPayrunMonth.endOf('month').toDate();
              } else {
                // Fallback: gunakan paymentDate - 1 bulan
                const latestPayDate = dayjs(latestDraftPayrun.paymentDate);
                finalPayrunMonth = latestPayDate.subtract(1, 'month');
                finalMonthStart = finalPayrunMonth.startOf('month').toDate();
                finalMonthEnd = finalPayrunMonth.endOf('month').toDate();
              }
            } else {
              // Fallback: gunakan paymentDate - 1 bulan
              const latestPayDate = dayjs(latestDraftPayrun.paymentDate);
              finalPayrunMonth = latestPayDate.subtract(1, 'month');
              finalMonthStart = finalPayrunMonth.startOf('month').toDate();
              finalMonthEnd = finalPayrunMonth.endOf('month').toDate();
            }
            
            // Gunakan paymentDate untuk checkPayrun query
            const latestPayDate = dayjs(latestDraftPayrun.paymentDate);
            finalCheckPayrunMonthStart = latestPayDate.startOf('month').toDate();
            finalCheckPayrunMonthEnd = latestPayDate.endOf('month').toDate();
            
          }
        } else if (checkPayrun) {
          // ✅ Pendekatan dinamis: Tentukan period month berdasarkan checkPayrun status
          // Jika checkPayrun sudah paid, cek apakah ada payrun draft yang lebih baru untuk period berikutnya
          let periodMonthFromStartMonth;
          
          // ✅ Cek apakah ada payrun draft yang lebih baru (untuk period berikutnya)
          let draftPayrunForNextPeriod = null;
          if (checkPayrun.status === 'paid') {
            const draftPayruns = await Payrun.findAll({
              where: {
                organizationUuid,
                status: {
                  [Op.in]: ['draft', 'paymentDue']
                }
              },
              attributes: ['uuid', 'status', 'paymentDate'],
              order: [['createdAt', 'DESC']],
              transaction
            });
            
            if (draftPayruns.length > 0) {
              // Gunakan payrun draft terbaru untuk menentukan period month
              draftPayrunForNextPeriod = draftPayruns[0];
            }
          }
          
          if (draftPayrunForNextPeriod) {
            // ✅ Prioritas 1: Jika ada payrun draft, gunakan paymentDate - 1 month untuk period month
            // paymentDate selalu di bulan berikutnya dari period month
            const draftPaymentDate = dayjs(draftPayrunForNextPeriod.paymentDate);
            periodMonthFromStartMonth = draftPaymentDate.subtract(1, 'month');
            
          } else if (dataPaySchedule?.startMonth) {
            // ✅ Prioritas 2: Jika tidak ada payrun draft, gunakan startMonth dengan logic dinamis
            const [monthName, year] = dataPaySchedule.startMonth.split('-');
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                               'July', 'August', 'September', 'October', 'November', 'December'];
            const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
            
            if (monthIndex !== -1 && year) {
              const startMonthDate = dayjs(`${year}-${String(monthIndex + 1).padStart(2, '0')}-01`);
              
              // ✅ Jika checkPayrun status = 'paid', period = next month dari startMonth
              // Ini untuk continuous flow: setelah payrun paid, period berikutnya adalah next month
              if (checkPayrun.status === 'paid') {
                const nextMonthIndex = (monthIndex + 1) % 12;
                const nextYear = monthIndex === 11 ? parseInt(year) + 1 : parseInt(year);
                periodMonthFromStartMonth = dayjs(`${nextYear}-${String(nextMonthIndex + 1).padStart(2, '0')}-01`);
              } else {
                // Payrun masih draft, gunakan startMonth langsung
                periodMonthFromStartMonth = startMonthDate;
              }
            } else {
              // Fallback: jika parsing gagal, gunakan paymentDate - 1 month
              const checkPayrunPaymentDate = dayjs(checkPayrun.paymentDate);
              periodMonthFromStartMonth = checkPayrunPaymentDate.subtract(1, 'month');
            }
          } else {
            // ✅ Prioritas 3: Jika startMonth tidak ada, gunakan paymentDate - 1 month sebagai fallback
            const checkPayrunPaymentDate = dayjs(checkPayrun.paymentDate);
            periodMonthFromStartMonth = checkPayrunPaymentDate.subtract(1, 'month');
          }
          
          // ✅ SELALU update
          const oldFinalPayrunMonth = finalPayrunMonth ? finalPayrunMonth.format('YYYY-MM-DD') : 'null';
          finalPayrunMonth = periodMonthFromStartMonth;
          finalMonthStart = finalPayrunMonth.startOf('month').toDate();
          finalMonthEnd = finalPayrunMonth.endOf('month').toDate();
          
        }
        
        if (checkPayrun?.status === 'paid' && dataPaySchedule?.startMonth && dataPaySchedule?.payDate) {
          // Parse startMonth dan payDate untuk calculate next month
          const [monthName, year] = dataPaySchedule.startMonth.split('-');
          const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                             'July', 'August', 'September', 'October', 'November', 'December'];
          const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
          
          if (monthIndex !== -1 && year) {
            // Calculate next startMonth (bulan berikutnya)
            const nextMonthIndex = (monthIndex + 1) % 12;
            const nextYear = monthIndex === 11 ? parseInt(year) + 1 : parseInt(year);
            const nextMonthName = monthNames[nextMonthIndex];
            const nextStartMonth = `${nextMonthName}-${nextYear}`;
            
            // Calculate next payDate (payDate + 1 bulan dengan day yang sama)
            const currentPayDate = dayjs(dataPaySchedule.payDate);
            const nextPayDate = currentPayDate.add(1, 'month');
            
            // Check apakah payrun untuk bulan berikutnya sudah ada
            const nextPayrunMonthStart = nextPayDate.startOf('month').toDate();
            const nextPayrunMonthEnd = nextPayDate.endOf('month').toDate();
            
            const nextCheckPayrun = await Payrun.findOne({
              where: {
                organizationUuid,
                paymentDate: {
                  [Op.between]: [nextPayrunMonthStart, nextPayrunMonthEnd]
                }
              },
              attributes: ['uuid', 'status', 'paymentDate'],
              order: [['createdAt', 'DESC']],
              transaction
            });
            
            // ✅ Jika belum ada payrun untuk bulan berikutnya, update semua variable untuk bulan berikutnya
            if (!nextCheckPayrun) {
              // Update payrunMonth untuk fetch data bulan berikutnya (attendance, loan, reimbursement, dll)
              finalPayrunMonth = dayjs(`${nextYear}-${String(nextMonthIndex + 1).padStart(2, '0')}-01`);
              finalMonthStart = finalPayrunMonth.startOf('month').toDate();
              finalMonthEnd = finalPayrunMonth.endOf('month').toDate();
              
              // Update checkPayrunMonth untuk query checkPayrun bulan berikutnya
              finalCheckPayrunMonthStart = nextPayDate.startOf('month').toDate();
              finalCheckPayrunMonthEnd = nextPayDate.endOf('month').toDate();
              
              // Set checkPayrun ke null karena belum ada payrun untuk bulan berikutnya
              finalCheckPayrun = null;
            } else {
              // Jika sudah ada payrun untuk bulan berikutnya, gunakan itu
              finalCheckPayrun = nextCheckPayrun;
            }
          }
        }

        let enhancedPaySchedule = dataPaySchedule;
        if (dataPaySchedule) {
          // ✅ Use finalPayrunMonth untuk determine current month name
          const currentMonthName = finalPayrunMonth.format('MMMM YYYY');
          
          // ✅ Use nextPayDate jika payrun bulan ini sudah paid, otherwise use original payDate
          // Note: Check checkPayrun (bulan ini), bukan finalCheckPayrun (bisa bulan berikutnya)
          let displayPayDate = dayjs(dataPaySchedule.payDate);
          if (checkPayrun?.status === 'paid' && dataPaySchedule?.startMonth && dataPaySchedule?.payDate) {
            const [monthName, year] = dataPaySchedule.startMonth.split('-');
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                               'July', 'August', 'September', 'October', 'November', 'December'];
            const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
            
            if (monthIndex !== -1 && year) {
              const nextMonthIndex = (monthIndex + 1) % 12;
              const nextYear = monthIndex === 11 ? parseInt(year) + 1 : parseInt(year);
              const nextStartMonth = `${monthNames[nextMonthIndex]}-${nextYear}`;
              const currentPayDate = dayjs(dataPaySchedule.payDate);
              displayPayDate = currentPayDate.add(1, 'month');
              
              // Update enhancedPaySchedule dengan data bulan berikutnya
              enhancedPaySchedule = {
                ...dataPaySchedule.toJSON(),
                startMonth: nextStartMonth, // ✅ "December-2025"
                payDate: displayPayDate.toDate(), // ✅ "2026-01-05"
                currentMonthPayDate: displayPayDate.toDate(),
                isCurrentMonthReady: !finalCheckPayrun,
                currentMonthName: currentMonthName // ✅ "December 2025"
              };
            } else {
              const payDayOfMonth = dayjs(dataPaySchedule.payDate).date();
              const currentMonthPayDate = dayjs().add(1, 'month').date(payDayOfMonth);
              enhancedPaySchedule = {
                ...dataPaySchedule.toJSON(),
                currentMonthPayDate: currentMonthPayDate.toDate(),
                isCurrentMonthReady: !finalCheckPayrun,
                currentMonthName: currentMonthName
              };
            }
          } else {
            // ✅ FIX: Jika finalCheckPayrun ditemukan dari latestDraftPayrun, update payDate tapi tetap gunakan startMonth dari PaySchedule
            if (finalCheckPayrun && !checkPayrun) {
              // Payrun ditemukan dari query latestDraftPayrun (payrun baru di bulan berikutnya)
              const latestPayDate = dayjs(finalCheckPayrun.paymentDate);
              
              // ✅ Gunakan startMonth dari PaySchedule (jika ada), bukan dari paymentDate
              // startMonth untuk data fetching, payDate untuk payment date
              const startMonthToUse = dataPaySchedule?.startMonth || `${finalPayrunMonth.format('MMMM')}-${finalPayrunMonth.format('YYYY')}`;
              
              enhancedPaySchedule = {
                ...dataPaySchedule.toJSON(),
                startMonth: startMonthToUse, // ✅ Tetap gunakan startMonth dari PaySchedule
                payDate: latestPayDate.toDate(), // ✅ Update payDate berdasarkan payrun terbaru
                currentMonthPayDate: latestPayDate.toDate(),
                isCurrentMonthReady: !finalCheckPayrun,
                currentMonthName: currentMonthName // ✅ Sudah menggunakan finalPayrunMonth yang benar
              };
            } else {
              const payDayOfMonth = dayjs(dataPaySchedule.payDate).date();
              const currentMonthPayDate = dayjs().add(1, 'month').date(payDayOfMonth);
              enhancedPaySchedule = {
                ...dataPaySchedule.toJSON(),
                currentMonthPayDate: currentMonthPayDate.toDate(),
                isCurrentMonthReady: !finalCheckPayrun,
                currentMonthName: currentMonthName
              };
            }
          }
        }

        // ✅ Use finalPayrunMonth instead of current month for employee joinDate filter
        const payrunMonthEnd = finalPayrunMonth.endOf('month').toDate();
        let rawSalaryDetailEmployee;
        if (finalCheckPayrun) {  
          const payrunEmployees = await PayrunEmployeeSummary.findAll({
            where: {
              payrunUuid: finalCheckPayrun.uuid,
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
                required: false
              }
            ],
            transaction
          });
        } else {
          rawSalaryDetailEmployee = await SalaryDetail.findAll({
            where: { organizationUuid },
            include: [
              {
                model: Employee,
                attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName', "isStatutoryComponents"],
                where: {
                  joinDate: {
                    [Op.lte]: payrunMonthEnd
                  }
                }
              },
              {
                model: SalaryDetailComponent,
                required: false
              }
            ],
            transaction
          });
        }

        const employeeMap = new Map();
        rawSalaryDetailEmployee.forEach(item => {
          if (!employeeMap.has(item.employeeUuid)) {
            employeeMap.set(item.employeeUuid, item);
          }
        });
        
        const dataSalaryDetailEmployee = Array.from(employeeMap.values());
        const dataSpk = await StatutoryComponentSpk.findOne({
          where: { organizationUuid },
          transaction,
        });

        // ✅ Use finalPayrunMonth instead of current month for loan pause check
        const payrunMonthYear = finalPayrunMonth.format('YYYY-MM');

        const isLoanPausedThisMonth = async (loanUuid) => {
          const loanPause = await LoanPause.findOne({
            where: {
              loanUuid,
              organizationUuid,
              status: 'active',
              // ✅ FIX: Loan paused jika pauseDate <= payrunMonth < resumeDate
              // Jika resumeDate = 2025-12, loan sudah resume di December (tidak paused lagi)
              pauseDate: { [Op.lte]: payrunMonthYear },
              resumeDate: { [Op.gt]: payrunMonthYear }, // ✅ Changed from >= to >
            },
            transaction,
          });        
          return !!loanPause;
        };

        // ✅ MAIN EMPLOYEE PROCESSING LOOP
        const allEmployees = await Promise.all(
          dataSalaryDetailEmployee.map(async (item) => {
            const employeeName = `${item.Employee.firstName} ${item.Employee.middleName || ""} ${item.Employee.lastName || ""}`.trim();
            const checkStatusPayrun = await PayRunRestriction.findOne({
              where: {
                employeeUuid: item.Employee?.uuid,
              },
              transaction
            });

            // ✅ FETCH PAYRUN SUMMARY (ada attendance + LOP data)
            const payrunEmployeeSummary = await PayrunEmployeeSummary.findOne({
              where: { employeeUuid: item.employeeUuid, organizationUuid },
              include: [{ model: Employee, attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName', "employeeId"] }],
              order: [['createdAt', 'DESC']],
              transaction
            });

            // ✅ Use finalPayrunMonth instead of current month for reimbursement query
            const startOfMonth = finalPayrunMonth.startOf("month").toDate();
            const endOfMonth = finalPayrunMonth.endOf("month").toDate();
            
            const dataReimbursement = await ReimbursementEmployeePortal.findAll({
              where: {
                employeeUuid: item.employeeUuid,
                organizationUuid,
                status: 'approve',
                claimDate: {
                  [Op.between]: [startOfMonth, endOfMonth]
                }
              },
              transaction
            });
            
            const totalApprovedReimbursement = dataReimbursement.reduce((sum, r) => 
              sum + (parseFloat(r.approvedAmount) || 0), 0
            );

            if (!payrunEmployeeSummary) {
              // ✅ FALLBACK - jika belum ada payrun summary
              const basicMonthly = parseFloat(item.basicMonthly) || 0;
              const fixedAllowanceMonthly = parseFloat(item.fixedAllowanceMonthly) || 0;
              let componentEarningsMonthly = 0;
              let bonusesMonthly = 0;
              let commissionsMonthly = 0;
              let customAllowancesMonthly = 0;
              let giftCouponsMonthly = 0;
              
              if (item.SalaryDetailComponents && item.SalaryDetailComponents.length > 0) {
                item.SalaryDetailComponents.forEach((component) => {
                  const amount = parseFloat(component.amount) || 0;
                  switch(component.type) {
                    case "Bonus":
                      bonusesMonthly += amount;
                      break;
                    case "Commission":
                      commissionsMonthly += amount;
                      break;
                    case "Custom Allowance":
                      customAllowancesMonthly += amount;
                      break;
                    case "Gift Coupon":
                      giftCouponsMonthly += amount;
                      break;
                    default:
                      if (component.type && component.type !== "Reimbursements") {
                        componentEarningsMonthly += amount;
                      }
                  }
                });
              }
              
              const grossMonthly = basicMonthly + fixedAllowanceMonthly + customAllowancesMonthly + bonusesMonthly + commissionsMonthly + giftCouponsMonthly + componentEarningsMonthly + totalApprovedReimbursement;
              
              const benefitDetails = PayrollHelper.calculateBenefitDetails(dataSpk, Math.round(Number(item.basicMonthly)));            
              const employeeSpk = benefitDetails.find(bd => bd.uuid === 'spk-employee');
              const employeerSpk = benefitDetails.find(bd => bd.uuid === 'spk-employer');
              const netMonthly = grossMonthly - (employeeSpk?.monthly || 0);

              // Query loans
              const loansForEmployee = await Loan.findAll({
                where: { 
                  employeeUuid: item.employeeUuid, 
                  organizationUuid 
                },
                include: [{ model: LoanName }],
                transaction
              });

              // ✅ Calculate loan deductions (fallback case)
              let totalLoanDeduction = 0;

              for (const loan of loansForEmployee) {
                const deductionStartDate = dayjs(loan.deductionStartDate);
                let instalmentAmount = parseFloat(loan.instalmentAmount) || 0;

                // ✅ Use deductionStartDate to check if loan is available for this payrun month
                const isLoanDisbursed = deductionStartDate.isSameOrBefore(finalPayrunMonth.endOf('month'), 'day');
                const hasRemainingInstalments = loan.paidOffInstalment > 0;
                
                // ✅ FIX: Calculate remaining amount after manual payments
                const loanAmount = parseFloat(loan.loanAmount) || 0;
                const amountRepaid = parseFloat(loan.amountRepaid) || 0;
                const remainingAmount = loanAmount - amountRepaid;
                
                // ✅ Skip if loan already fully paid
                if (remainingAmount <= 0) {
                  continue; // Loan already fully paid
                }
                
                // ✅ FIX: Use minimum of instalmentAmount and remainingAmount
                instalmentAmount = Math.min(instalmentAmount, remainingAmount);

                if (isLoanDisbursed && hasRemainingInstalments && instalmentAmount > 0) { 
                  const isPaused = await isLoanPausedThisMonth(loan.uuid);
                  // ✅ Check apakah deductionStartDate berada dalam bulan payrun
                  const isDeductionStarted = deductionStartDate.isSameOrBefore(finalPayrunMonth.endOf('month'), 'day');

                  if (isPaused || !isDeductionStarted) {
                    instalmentAmount = 0;
                  }

                  totalLoanDeduction += instalmentAmount;
                }
              }
              
              return {
                employeeUuid: item.employeeUuid,
                employeeName: employeeName,
                paidDays: 30,
                grossPay: grossMonthly,
                deductions: totalLoanDeduction,
                taxes: 0,
                benefits: (employeeSpk?.monthly || 0) + (employeerSpk?.monthly || 0),
                reimbursements: totalApprovedReimbursement,
                earnings: grossMonthly - totalApprovedReimbursement,
                netPay: netMonthly - totalLoanDeduction,
                monthlyCtc: Number(item.totalAnnual) / 12,
                lopDays: 0,
                attendanceMetrics: null,
                status: checkStatusPayrun
              };
            }

            // ✅ USE PAYRUN SUMMARY DATA (sudah ada attendance + LOP)
            const plainData = payrunEmployeeSummary.toJSON();

            // ✅ FETCH ALLOWANCES DARI SALARYDETAIL
            const dataSalaryDetailForAllowances = await SalaryDetail.findOne({
              where: { employeeUuid: item.employeeUuid, organizationUuid },
              attributes: [
                'fixedAllowanceMonthly',
                'hraMonthly',
                'dearnessAllowanceMonthly',
                'conveyanceAllowanceMonthly',
                'childrenEducationAllowanceMonthly',
                'hostelExpenditureAllowanceMonthly',
                'transportAllowanceMonthly',
                'helperAllowanceMonthly',
                'travellingAllowanceMonthly',
                'uniformAllowanceMonthly',
                'dailyAllowanceMonthly',
                'cityCompensatoryAllowanceMonthly',
                'overtimeAllowanceMonthly',
                'telephoneAllowanceMonthly',
                'fixedMedicalAllowanceMonthly',
                'projectAllowanceMonthly',
                'foodAllowanceMonthly',
                'holidayAllowanceMonthly',
                'entertainmentAllowanceMonthly',
                'foodCouponMonthly',
                'researchAllowanceMonthly',
                'booksAndPeriodicalsAllowanceMonthly',
                'fuelAllowanceMonthly',
                'driverAllowanceMonthly',
                'leaveTravelAllowanceMonthly',
                'vehicleMaintenanceAllowanceMonthly',
                'telephoneAndInternetAllowanceMonthly',
                'shiftAllowanceMonthly'
              ],
              transaction
            });

            // ✅ MERGE ALLOWANCES
            if (dataSalaryDetailForAllowances) {
              const salaryDetailData = dataSalaryDetailForAllowances.toJSON();
              const monthlyAttributesSalaryComponent = [
                'fixedAllowanceMonthly',
                'hraMonthly',
                'dearnessAllowanceMonthly',
                'conveyanceAllowanceMonthly',
                'childrenEducationAllowanceMonthly',
                'hostelExpenditureAllowanceMonthly',
                'transportAllowanceMonthly',
                'helperAllowanceMonthly',
                'travellingAllowanceMonthly',
                'uniformAllowanceMonthly',
                'dailyAllowanceMonthly',
                'cityCompensatoryAllowanceMonthly',
                'overtimeAllowanceMonthly',
                'telephoneAllowanceMonthly',
                'fixedMedicalAllowanceMonthly',
                'projectAllowanceMonthly',
                'foodAllowanceMonthly',
                'holidayAllowanceMonthly',
                'entertainmentAllowanceMonthly',
                'foodCouponMonthly',
                'researchAllowanceMonthly',
                'booksAndPeriodicalsAllowanceMonthly',
                'fuelAllowanceMonthly',
                'driverAllowanceMonthly',
                'leaveTravelAllowanceMonthly',
                'vehicleMaintenanceAllowanceMonthly',
                'telephoneAndInternetAllowanceMonthly',
                'shiftAllowanceMonthly'
              ];
              
              monthlyAttributesSalaryComponent.forEach(field => {
                plainData[field] = parseFloat(salaryDetailData[field]) || parseFloat(plainData[field]) || 0;
              });
            }

            // ✅ CALCULATE ATTENDANCE ADJUSTMENT
            // ✅ Use payrunMonth instead of current month for attendance calculation
            const calculateAttendanceAdjustment = async (employeeUuid, organizationUuid, basicMonthly, paySchedule, manualAbsentDays = null) => {
              try {
                let startDate, endDate, totalBaseDays, weekendTreatment;
                
                if (paySchedule?.salaryCalculation === "organization") {
                  const monthStart = finalPayrunMonth.startOf("month");
                  let currentDate = monthStart;
                  let workingDaysCount = 0;
                  
                  while (workingDaysCount < paySchedule.orgWorkingDays) {
                    const dayOfWeek = currentDate.day();
                    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                      workingDaysCount++;
                    }
                    if (workingDaysCount < paySchedule.orgWorkingDays) {
                      currentDate = currentDate.add(1, 'day');
                    }
                  }
                  
                  startDate = monthStart.format('DD-MMM-YYYY');
                  endDate = currentDate.format('DD-MMM-YYYY');
                  totalBaseDays = paySchedule.orgWorkingDays;
                  weekendTreatment = 'unpaid';
                  
                } else {
                  startDate = finalPayrunMonth.startOf("month").format('DD-MMM-YYYY');
                  endDate = finalPayrunMonth.endOf("month").format('DD-MMM-YYYY');
                  totalBaseDays = finalPayrunMonth.daysInMonth();
                  weekendTreatment = 'paid';
                  
                }
                
                const attendanceData = await ServiceReport.getEmployeeAttendanceCalendar(
                  { startDate, endDate },
                  organizationUuid,
                  employeeUuid
                );
                
                const attendanceMetrics = {
                  totalDays: 0,
                  presentDays: 0,
                  weekendDays: 0,
                  halfDays: 0,
                  absentDays: 0,
                  originalAbsentDays: 0, // ✅ Track original
                  holidayDays: 0,
                  paidLeaveDays: 0,
                  unpaidLeaveDays: 0,
                  paidDaysEquivalent: 0,
                  salaryCalculationMode: paySchedule?.salaryCalculation || 'calendar',
                  baseDays: totalBaseDays,
                  weekendTreatment: weekendTreatment
                };

                Object.entries(attendanceData || {}).forEach(([date, status]) => {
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
                      }
                      break;
                    case 'holiday':
                      attendanceMetrics.holidayDays++;
                      attendanceMetrics.paidDaysEquivalent += 1.0;
                      break;
                    case 'paid-leave':
                      attendanceMetrics.paidLeaveDays++;
                      attendanceMetrics.paidDaysEquivalent += 1.0;
                      break;
                    case 'unpaid-leave':
                      attendanceMetrics.unpaidLeaveDays++;
                      attendanceMetrics.paidDaysEquivalent += 0.0;
                      break;
                    case 'half-day':
                      attendanceMetrics.halfDays++;
                      attendanceMetrics.paidDaysEquivalent += 0.5;
                      break;
                    case 'absent':
                      attendanceMetrics.paidDaysEquivalent += 0.0;
                      break;
                    case 'no-shift-assigned':
                      attendanceMetrics.noShiftDays = (attendanceMetrics.noShiftDays || 0) + 1;
                      attendanceMetrics.paidDaysEquivalent += 0.0;
                      break;
                    default:
                      attendanceMetrics.unknownStatusDays = (attendanceMetrics.unknownStatusDays || 0) + 1;
                      attendanceMetrics.paidDaysEquivalent += 0.0;
                      break;
                  }
                });

                // ✅ Calculate absent days: Total Days - Paid Days Equivalent
                attendanceMetrics.absentDays = attendanceMetrics.totalDays - attendanceMetrics.paidDaysEquivalent;
                attendanceMetrics.originalAbsentDays = attendanceMetrics.absentDays;

                // ✅ Apply manual absent override if provided
                if (manualAbsentDays !== null && manualAbsentDays !== undefined) {
                  const absentDifference = attendanceMetrics.originalAbsentDays - manualAbsentDays;
                  
                  // If manual absent is LESS than original, ADD to paidDaysEquivalent
                  if (absentDifference > 0) {
                    attendanceMetrics.paidDaysEquivalent += absentDifference;
                    attendanceMetrics.absentDays = manualAbsentDays;
                  }
                }

                const dailyRate = parseFloat(basicMonthly) / totalBaseDays;
                const attendanceAdjustedSalary = dailyRate * attendanceMetrics.paidDaysEquivalent;
                
                return {
                  dailyRate,
                  attendanceMetrics,
                  attendanceAdjustedSalary
                };
                
              } catch (error) {
                // ✅ Use payrunMonth instead of current month for error fallback
                return {
                  dailyRate: parseFloat(basicMonthly) / finalPayrunMonth.daysInMonth(),
                  attendanceMetrics: null,
                  attendanceAdjustedSalary: parseFloat(basicMonthly)
                };
              }
            };

            // ✅ CHECK if there's manual absent override from DB
            const hasManualAbsentOverride = plainData?.absent !== null && 
                                            plainData?.absent !== undefined;

            // ✅ RUN ATTENDANCE CALCULATION WITH MANUAL ABSENT
            const attendanceAdjustment = await calculateAttendanceAdjustment(
              plainData.employeeUuid, 
              organizationUuid, 
              plainData.basicMonthly,
              dataPaySchedule,
              hasManualAbsentOverride ? parseFloat(plainData.absent) : null // ✅ Pass manual absent!
            );

            // ✅ CALCULATE LOP DEDUCTION
            const effectiveLopDays = (plainData?.lopDays && plainData.lopDays > 0) 
              ? plainData.lopDays 
              : 0;

            const paidDaysWithLop = Math.max(0, 
              attendanceAdjustment.attendanceMetrics.paidDaysEquivalent - effectiveLopDays
            );

            const dailyRate = attendanceAdjustment.dailyRate;
            const basicAdjustedWithLop = dailyRate * paidDaysWithLop;

            // ✅ CALCULATE COMPONENTS FROM SALARY DETAIL
            let componentEarningsMonthly = 0;
            let bonusesMonthly = 0;
            let commissionsMonthly = 0;
            let customAllowancesMonthly = 0;
            let giftCouponsMonthly = 0;
            
            if (item.SalaryDetailComponents && item.SalaryDetailComponents.length > 0) {
              item.SalaryDetailComponents.forEach((component) => {
                const amount = parseFloat(component.amount) || 0;
                switch(component.type) {
                  case "Bonus":
                    bonusesMonthly += amount;
                    break;
                  case "Commission":
                    commissionsMonthly += amount;
                    break;
                  case "Custom Allowance":
                    customAllowancesMonthly += amount;
                    break;
                  case "Gift Coupon":
                    giftCouponsMonthly += amount;
                    break;
                  default:
                    if (component.type && component.type !== "Reimbursements") {
                      componentEarningsMonthly += amount;
                    }
                }
              });
            }

            // ✅ BUILD EARNINGS BREAKDOWN
            const fixedAllowanceMonthly = parseFloat(plainData.fixedAllowanceMonthly) || 0;
            const hraMonthly = parseFloat(plainData.hraMonthly) || 0;
            const dearnessAllowanceMonthly = parseFloat(plainData.dearnessAllowanceMonthly) || 0;
            const conveyanceAllowanceMonthly = parseFloat(plainData.conveyanceAllowanceMonthly) || 0;
            const childrenEducationAllowanceMonthly = parseFloat(plainData.childrenEducationAllowanceMonthly) || 0;
            const hostelExpenditureAllowanceMonthly = parseFloat(plainData.hostelExpenditureAllowanceMonthly) || 0;
            const transportAllowanceMonthly = parseFloat(plainData.transportAllowanceMonthly) || 0;
            const helperAllowanceMonthly = parseFloat(plainData.helperAllowanceMonthly) || 0;
            const travellingAllowanceMonthly = parseFloat(plainData.travellingAllowanceMonthly) || 0;
            const uniformAllowanceMonthly = parseFloat(plainData.uniformAllowanceMonthly) || 0;
            const dailyAllowanceMonthly = parseFloat(plainData.dailyAllowanceMonthly) || 0;
            const cityCompensatoryAllowanceMonthly = parseFloat(plainData.cityCompensatoryAllowanceMonthly) || 0;
            const overtimeAllowanceMonthly = parseFloat(plainData.overtimeAllowanceMonthly) || 0;
            const telephoneAllowanceMonthly = parseFloat(plainData.telephoneAllowanceMonthly) || 0;
            const fixedMedicalAllowanceMonthly = parseFloat(plainData.fixedMedicalAllowanceMonthly) || 0;
            const projectAllowanceMonthly = parseFloat(plainData.projectAllowanceMonthly) || 0;
            const foodAllowanceMonthly = parseFloat(plainData.foodAllowanceMonthly) || 0;
            const holidayAllowanceMonthly = parseFloat(plainData.holidayAllowanceMonthly) || 0;
            const entertainmentAllowanceMonthly = parseFloat(plainData.entertainmentAllowanceMonthly) || 0;
            const foodCouponMonthly = parseFloat(plainData.foodCouponMonthly) || 0;
            const researchAllowanceMonthly = parseFloat(plainData.researchAllowanceMonthly) || 0;
            const booksAndPeriodicalsAllowanceMonthly = parseFloat(plainData.booksAndPeriodicalsAllowanceMonthly) || 0;
            const fuelAllowanceMonthly = parseFloat(plainData.fuelAllowanceMonthly) || 0;
            const driverAllowanceMonthly = parseFloat(plainData.driverAllowanceMonthly) || 0;
            const leaveTravelAllowanceMonthly = parseFloat(plainData.leaveTravelAllowanceMonthly) || 0;
            const vehicleMaintenanceAllowanceMonthly = parseFloat(plainData.vehicleMaintenanceAllowanceMonthly) || 0;
            const telephoneAndInternetAllowanceMonthly = parseFloat(plainData.telephoneAndInternetAllowanceMonthly) || 0;
            const shiftAllowanceMonthly = parseFloat(plainData.shiftAllowanceMonthly) || 0;

            const totalAllowances = fixedAllowanceMonthly + hraMonthly + dearnessAllowanceMonthly + 
                                  conveyanceAllowanceMonthly + childrenEducationAllowanceMonthly + 
                                  hostelExpenditureAllowanceMonthly + transportAllowanceMonthly + 
                                  helperAllowanceMonthly + travellingAllowanceMonthly + uniformAllowanceMonthly + 
                                  dailyAllowanceMonthly + cityCompensatoryAllowanceMonthly + overtimeAllowanceMonthly + 
                                  telephoneAllowanceMonthly + fixedMedicalAllowanceMonthly + projectAllowanceMonthly + 
                                  foodAllowanceMonthly + holidayAllowanceMonthly + entertainmentAllowanceMonthly + 
                                  foodCouponMonthly + researchAllowanceMonthly + booksAndPeriodicalsAllowanceMonthly + 
                                  fuelAllowanceMonthly + driverAllowanceMonthly + leaveTravelAllowanceMonthly + 
                                  vehicleMaintenanceAllowanceMonthly + telephoneAndInternetAllowanceMonthly + 
                                  shiftAllowanceMonthly;

            // ✅ ADD: Fetch Fixed Pay Custom Allowance (sama seperti detail employee)
            const dataSalaryDetailForCustomAllowance = await SalaryDetail.findOne({
              where: { employeeUuid: item.employeeUuid, organizationUuid },
              transaction
            });

            let customAllowanceTotal = 0;
            let basicCustomAllowanceTotal = 0;
            if (dataSalaryDetailForCustomAllowance) {
              const fixedPayComponents = await SalaryDetailComponent.findAll({
                where: {
                  organizationUuid,
                  salaryDetailUuid: dataSalaryDetailForCustomAllowance.uuid,
                  type: "Custom Allowance",
                  payoutDate: null, // Fixed Pay tidak punya payoutDate
                  salaryComponentEarningUuid: { [Op.ne]: null }
                },
                include: [{
                  model: SalaryComponentEarning,
                  where: {
                    payType: "Fixed Pay",
                    isActive: true
                  },
                  attributes: ['uuid', 'earningName', 'nameInPayslip'],
                  required: true
                }],
                transaction
              });
              
              fixedPayComponents.forEach(comp => {
                const amount = parseFloat(comp.amount) || 0;
                const earningName = comp.SalaryComponentEarning?.earningName || comp.SalaryComponentEarning?.nameInPayslip || '';
                
                // ✅ Pisahkan berdasarkan earningName
                if (earningName.toLowerCase().includes('basic')) {
                  basicCustomAllowanceTotal += amount;
                } else {
                  customAllowanceTotal += amount;
                }
              });
            }

            const additionalEarnings = (parseFloat(plainData.bonus) || 0) + 
                          (parseFloat(plainData.commission) || 0) + 
                          (parseFloat(plainData.leaveEncashment) || 0);
            // ✅ UPDATE: totalEarnings (include customAllowance, sama seperti detail employee)
            const totalEarnings = basicAdjustedWithLop + totalAllowances + customAllowanceTotal + basicCustomAllowanceTotal + additionalEarnings;
            const grossPay = totalEarnings + totalApprovedReimbursement;

            // ✅ FETCH ONE-TIME EARNINGS (sama seperti detail employee)
            const dataSalaryDetailForOneTimeEarnings = await SalaryDetail.findOne({
              where: { employeeUuid: item.employeeUuid, organizationUuid },
              transaction
            });

            let oneTimeEarningsFromComponents = 0;
            if (dataSalaryDetailForOneTimeEarnings) {
              const startOfMonth = finalPayrunMonth.startOf('month').toDate();
              const endOfMonth = finalPayrunMonth.endOf('month').toDate();
              
              const whereClause = {
                organizationUuid,
                salaryDetailUuid: dataSalaryDetailForOneTimeEarnings.uuid,
                salaryDetailReviseUuid: null, // Only get from active salary detail, not revise
                [Op.or]: [
                  {
                    type: { [Op.in]: ['Bonus', 'Commission', 'Gift Coupon'] },
                    payoutDate: {
                      [Op.between]: [startOfMonth, endOfMonth]
                    }
                  },
                  {
                    type: 'Custom Allowance',
                    payoutDate: {
                      [Op.between]: [startOfMonth, endOfMonth],
                      [Op.ne]: null
                    }
                  }
                ]
              };

              // ✅ Exclude one-time earnings that have been used in paid payruns
              const paidPayruns = await Payrun.findAll({
                where: { organizationUuid, status: 'paid' },
                attributes: ['uuid'],
                transaction
              });
              
              const paidPayrunUuids = paidPayruns.map(p => p.uuid);
              if (paidPayrunUuids.length > 0) {
                whereClause.usedInPayrunUuid = {
                  [Op.or]: [
                    null,
                    { [Op.notIn]: paidPayrunUuids }
                  ]
                };
              } else {
                whereClause.usedInPayrunUuid = null;
              }

              const oneTimeEarningsComponents = await SalaryDetailComponent.findAll({
                where: whereClause,
                include: [{
                  model: SalaryComponentEarning,
                  attributes: ['uuid', 'earningName', 'nameInPayslip'],
                  required: false
                }],
                transaction
              });

              oneTimeEarningsComponents.forEach(component => {
                const componentJson = component.toJSON ? component.toJSON() : component;
                const amount = parseFloat(componentJson.amount) || 0;
                oneTimeEarningsFromComponents += amount;
              });
            }

            // ✅ CALCULATE LOANS
            const loansForEmployee = await Loan.findAll({
              where: { 
                employeeUuid: item.employeeUuid, 
                organizationUuid 
              },
              include: [{ model: LoanName }],
              transaction
            });

            // ✅ Calculate loan deductions (sama seperti detail employee)
            let totalLoanDeduction = 0;
            // ✅ Get payrunUuid and payrunStatus from finalCheckPayrun (setelah logic di atas)
            const payrunUuid = finalCheckPayrun?.uuid || null;
            const payrunStatus = finalCheckPayrun?.status || null;

            for (const loan of loansForEmployee) {
              const deductionStartDate = dayjs(loan.deductionStartDate);
              let instalmentAmount = parseFloat(loan.instalmentAmount) || 0;

              // ✅ Use deductionStartDate to check if loan is available for this payrun month
              const isLoanDisbursed = deductionStartDate.isSameOrBefore(finalPayrunMonth.endOf('month'), 'day');
              const hasRemainingInstalments = loan.paidOffInstalment > 0;
              
              // ✅ Check if this is one-time loan
              const isOneTimeLoan = parseFloat(loan.loanAmount) === parseFloat(loan.instalmentAmount);
              
              // ✅ Filter: Skip loan jika deductionStartDate masih di masa depan atau di luar bulan payrun
              const isDeductionStarted = deductionStartDate.isSameOrBefore(finalPayrunMonth.endOf('month'), 'day');
              
              if (!isDeductionStarted) {
                continue; // Skip loan yang deductionStartDate masih di masa depan atau di luar bulan payrun
              }
              
              // ✅ FIX: Check if loan already has payment in this payrun (draft or paid)
              // For one-time loans, we need to show them if they have payment in this payrun
              // even if remainingAmount = 0 (so they can be cancelled if payrun is cancelled)
              let hasPaymentInThisPayrun = false;
              let paymentAmountInThisPayrun = 0;
              if (payrunUuid) {
                const existingPayment = await LoanPayment.findOne({
                  where: {
                    loanUuid: loan.uuid,
                    payrunUuid: payrunUuid,
                    organizationUuid
                  },
                  transaction
                });
                hasPaymentInThisPayrun = !!existingPayment;
                if (existingPayment) {
                  paymentAmountInThisPayrun = parseFloat(existingPayment.amount) || 0;
                }
              }
              
              // ✅ FIX: Calculate remaining amount after manual payments
              // If user paid 5 manually from 10, remainingAmount = 5, so deduction should be 5, not 10
              const loanAmount = parseFloat(loan.loanAmount) || 0;
              const amountRepaid = parseFloat(loan.amountRepaid) || 0;
              const remainingAmount = loanAmount - amountRepaid;
              
              // ✅ Skip if loan already fully paid (unless it has payment in this payrun)
              // For one-time loans with payment in this payrun, we still need to show them
              // even if remainingAmount = 0 (so they can be cancelled if payrun is cancelled)
              if (remainingAmount <= 0 && !(isOneTimeLoan && hasPaymentInThisPayrun)) {
                continue; // Loan already fully paid and not in this payrun
              }
              
              // ✅ FIX: Use payment amount from LoanPayment if exists, otherwise calculate from remainingAmount
              // If payment already exists in this payrun, use that amount (for display purposes)
              // Otherwise, use minimum of instalmentAmount and remainingAmount
              if (hasPaymentInThisPayrun && paymentAmountInThisPayrun > 0) {
                instalmentAmount = paymentAmountInThisPayrun;
              } else {
                instalmentAmount = remainingAmount > 0 
                  ? Math.min(instalmentAmount, remainingAmount)
                  : (isOneTimeLoan && hasPaymentInThisPayrun ? instalmentAmount : 0);
              }
              
              // ✅ FIX: Check if loan already paid in this payrun (sama seperti detail employee)
              // Only consider loan as "already paid" if payrun status is "paid"
              // If payrun is cancelled (draft/paymentDue/reject), ignore existing LoanPayment records
              let isAlreadyPaid = false;
              if (payrunUuid && payrunStatus === 'paid') {
                isAlreadyPaid = hasPaymentInThisPayrun;
              }
              
              // ✅ FIX: For one-time loans, show if:
              // 1. Has remaining instalments, OR
              // 2. Has payment in this payrun (even if remainingAmount = 0), OR
              // 3. No payment in this payrun but still has remaining amount
              const shouldShowLoan = hasRemainingInstalments || 
                (isOneTimeLoan && hasPaymentInThisPayrun) || 
                (isOneTimeLoan && !hasPaymentInThisPayrun && remainingAmount > 0);

              if (isLoanDisbursed && shouldShowLoan && instalmentAmount > 0) {
                const isPaused = await isLoanPausedThisMonth(loan.uuid);
                if (isPaused) instalmentAmount = 0;
                
                // ✅ Only add if instalmentAmount > 0 (sama seperti detail employee)
                if (instalmentAmount > 0) {
                  totalLoanDeduction += instalmentAmount;
                }
              }
            }

            // ✅ CHECK effectSpk flag (default true jika undefined/null)
            const shouldApplySpkAdjustment = plainData?.effectSpk !== false;

            // ✅ CONDITIONAL SPK CALCULATION BASED ON effectSpk FLAG
            // Jika effectSpk = true (default): pakai adjusted salary (kena LOP)
            // Jika effectSpk = false: pakai original salary (gak kena LOP)
            const originalBasicMonthly = parseFloat(plainData.basicMonthly);
            const spkBaseSalary = shouldApplySpkAdjustment 
              ? Math.round(Number(basicAdjustedWithLop))  // ✅ Pakai adjusted (dengan LOP)
              : Math.round(Number(originalBasicMonthly)); // ✅ Pakai original (tanpa LOP)

            // ✅ CALCULATE SPK dengan conditional base salary
            const benefitDetails = PayrollHelper.calculateBenefitDetails(dataSpk, spkBaseSalary);

            const employeeSpk = benefitDetails.find(bd => bd.uuid === 'spk-employee');
            const employeerSpk = benefitDetails.find(bd => bd.uuid === 'spk-employer');
            const adminSpk = benefitDetails.find(bd => bd.uuid === 'spk-admin');

            // ✅ UPDATE: Gross Pay (include one-time earnings, sama seperti detail employee)
            const totalGrossPay = grossPay + oneTimeEarningsFromComponents;

            // ✅ UPDATE: Deductions (include SPK employee contribution, sama seperti detail employee)
            const spkEmployeeContribution = employeeSpk?.monthly || 0;
            const totalDeductions = spkEmployeeContribution + totalLoanDeduction;

            // ✅ UPDATE: Net Pay (sama seperti detail employee)
            // SPK Employee Contribution: Only deduct if citizenCategory is NOT "Foreigner"
            const citizenshipCategory = item.Employee?.citizenCategory || null;
            const spkDeductionForNetPay = citizenshipCategory === "Foreigner" ? 0 : spkEmployeeContribution;
            const netPay = totalGrossPay - spkDeductionForNetPay - totalLoanDeduction;

            return {
              employeeUuid: item.employeeUuid,
              employeeName: employeeName,
              paidDays: paidDaysWithLop,
              grossPay: totalGrossPay, // ✅ Updated: include one-time earnings
              deductions: totalDeductions, // ✅ Updated: include SPK employee contribution
              taxes: 0,
              benefits: (employeerSpk?.monthly || 0) + (adminSpk?.monthly || 0),
              reimbursements: totalApprovedReimbursement,
              earnings: totalEarnings + oneTimeEarningsFromComponents, // ✅ Updated: include one-time earnings
              netPay: netPay, // ✅ Updated: sama seperti detail employee
              monthlyCtc: Number(item.totalAnnual) / 12,
              lopDays: effectiveLopDays,
              attendanceMetrics: attendanceAdjustment.attendanceMetrics,
              status: checkStatusPayrun
            };
          })
        );

        // ✅ AGGREGATE PAYROLL DATA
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
          checkPayrun: finalCheckPayrun,
          isCurrentMonthReady: !finalCheckPayrun,
          currentMonth: finalPayrunMonth.format('MMMM YYYY'),
          currentMonthStatus: finalCheckPayrun ? finalCheckPayrun.status : 'ready'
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

  static async getDetailEmployeePayrun(organizationUuid, uuid, payrunMonth = null) {
    const transaction = await sequelize.transaction();
    try {
      const isSameOrAfter = require('dayjs/plugin/isSameOrAfter');
      const isBetween = require('dayjs/plugin/isBetween');
      dayjs.extend(isSameOrAfter);
      dayjs.extend(isBetween);
      
      const dataLoan = await Loan.findAll({
        where: { employeeUuid: uuid, organizationUuid },
        include: [{ model: LoanName }],
        transaction
      });
      
      // ✅ Fetch PayrunEmployeeSummary FIRST to get payrunUuid and paymentDate for one-time earnings query
      const dataPayrunEmployeeSummary = await PayrunEmployeeSummary.findOne({
        where: { employeeUuid: uuid, organizationUuid },
        include: [{ model: Employee, attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName', "employeeId", "citizenCategory"] }],
        order: [['createdAt', 'DESC']],
        transaction
      });
      
      // ✅ Get payrun status to determine if one-time earnings should be shown
      let payrunStatus = null;
      if (dataPayrunEmployeeSummary?.payrunUuid) {
        const payrun = await Payrun.findOne({
          where: { uuid: dataPayrunEmployeeSummary.payrunUuid, organizationUuid },
          attributes: ['status'],
          transaction
        });
        payrunStatus = payrun?.status || null;
      }

      // ✅ Get PaySchedule to determine startMonth for data fetching
      const dataPaySchedule = await PaySchedule.findOne({ where: { organizationUuid }, transaction });
      
      // ✅ FIX: Use payrunMonth parameter if provided, otherwise use PayrunEmployeeSummary.paymentDate (more accurate)
      // payrunMonth format: "December-2025" (monthName-year) or dayjs object
      let payrunDate;
      
      if (payrunMonth) {
        // ✅ Prioritas 1: payrunMonth parameter (from createPayrun)
        if (typeof payrunMonth === 'string') {
          // Format: "December-2025"
          const [monthName, year] = payrunMonth.split('-');
          const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                             'July', 'August', 'September', 'October', 'November', 'December'];
          const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
          if (monthIndex !== -1 && year) {
            payrunDate = dayjs(`${year}-${String(monthIndex + 1).padStart(2, '0')}-01`);
          } else {
            payrunDate = dayjs(payrunMonth);
          }
        } else {
          // dayjs object or Date
          payrunDate = dayjs(payrunMonth);
        }
      } else if (dataPaySchedule?.startMonth) {
        // ✅ Prioritas 2: PaySchedule.startMonth dengan logic dinamis (sama seperti getNextMonth)
        // Cek apakah ada payrun draft yang lebih baru untuk menentukan period month yang benar
        let draftPayrunForPeriod = null;
        const draftPayruns = await Payrun.findAll({
          where: {
            organizationUuid,
            status: {
              [Op.in]: ['draft', 'paymentDue']
            }
          },
          attributes: ['uuid', 'status', 'paymentDate'],
          order: [['createdAt', 'DESC']],
          transaction
        });
        
        if (draftPayruns.length > 0) {
          // Gunakan payrun draft terbaru untuk menentukan period month
          draftPayrunForPeriod = draftPayruns[0];
        }
        
        if (draftPayrunForPeriod) {
          // ✅ Prioritas 1: Jika ada payrun draft, gunakan paymentDate - 1 month untuk period month
          // paymentDate selalu di bulan berikutnya dari period month
          const draftPaymentDate = dayjs(draftPayrunForPeriod.paymentDate);
          payrunDate = draftPaymentDate.subtract(1, 'month');
          
        } else {
          // ✅ Prioritas 2: Jika tidak ada payrun draft, gunakan startMonth langsung
          const [monthName, year] = dataPaySchedule.startMonth.split('-');
          const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                             'July', 'August', 'September', 'October', 'November', 'December'];
          const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
          
          if (monthIndex !== -1 && year) {
            payrunDate = dayjs(`${year}-${String(monthIndex + 1).padStart(2, '0')}-01`);
          } else {
            // Fallback: use current month if parsing fails
            payrunDate = dayjs();
          }
        }
      } else if (dataPayrunEmployeeSummary?.paymentDate) {
        // ✅ Prioritas 3: paymentDate from PayrunEmployeeSummary (fallback jika startMonth tidak ada)
        // ✅ FIX: Period month = payment date - 1 month (payment date is usually in the next month)
        // Example: paymentDate = 2026-01-04 → period = December 2025
        // Hanya digunakan sebagai fallback jika startMonth tidak tersedia
        const paymentDate = dayjs(dataPayrunEmployeeSummary.paymentDate);
        payrunDate = paymentDate.subtract(1, 'month');
      } else {
        // Final fallback: use current month
        payrunDate = dayjs();
      }
      
      const startOfMonth = payrunDate.startOf("month").toDate();
      const endOfMonth = payrunDate.endOf("month").toDate();
      const currentMonthYear = payrunDate.format('YYYY-MM');
      

      const dataReimbursement = await ReimbursementEmployeePortal.findAll({
        where: { employeeUuid: uuid, organizationUuid, status: 'approve', claimDate: { [Op.between]: [startOfMonth, endOfMonth] } },
        include: [{ model: ReimbursementEmployeePortalBill, as: 'bills', include: [{ model: SalaryDetailComponent, include: [{ model: SalaryComponentReimbursement }] }] }],
        transaction
      });

      const isLoanPausedThisMonth = async (loanUuid) => {
        const loanPause = await LoanPause.findOne({
          where: { 
            loanUuid, 
            organizationUuid, 
            status: 'active',
            // ✅ FIX: Loan paused jika pauseDate <= payrunMonth < resumeDate
            // Jika resumeDate = 2025-12, loan sudah resume di December (tidak paused lagi)
            pauseDate: { [Op.lte]: currentMonthYear },
            resumeDate: { [Op.gt]: currentMonthYear }, // ✅ Changed from >= to >
          },
          transaction,
        });        
        return !!loanPause;
      };

      const calculateLoanDeductions = async (loans) => {
        const results = [];
        const payrunUuid = dataPayrunEmployeeSummary?.payrunUuid;
        
        for (const loan of loans) {
          const deductionStartDate = dayjs(loan.deductionStartDate);
          let instalmentAmount = parseFloat(loan.instalmentAmount) || 0;
          
          // ✅ Use deductionStartDate to check if loan is available for this payrun month
          const isLoanDisbursed = deductionStartDate.isSameOrBefore(payrunDate.endOf('month'), 'day');
          const hasRemainingInstalments = loan.paidOffInstalment > 0;
          
          // ✅ Check if this is Salary Advance
          const isSalaryAdvance = loan.isSalaryAdvance === true || loan.LoanName?.isAdvanceSalary === true;
          
          // ✅ Check if this is one-time loan
          const isOneTimeLoan = parseFloat(loan.loanAmount) === parseFloat(loan.instalmentAmount);
          
          // ✅ Filter: Skip loan jika deductionStartDate masih di masa depan atau di luar bulan payrun
          const isDeductionStarted = deductionStartDate.isSameOrBefore(payrunDate.endOf('month'), 'day');
          
          if (!isDeductionStarted) {
            continue; // Skip loan yang deductionStartDate masih di masa depan atau di luar bulan payrun
          }
          
          // ✅ FIX: Check if loan already has payment in this payrun (draft or paid)
          // For one-time loans, we need to show them if they have payment in this payrun
          // even if remainingAmount = 0 (so they can be cancelled if payrun is cancelled)
          let hasPaymentInThisPayrun = false;
          let paymentAmountInThisPayrun = 0;
          if (payrunUuid) {
            const existingPayment = await LoanPayment.findOne({
              where: {
                loanUuid: loan.uuid,
                payrunUuid: payrunUuid,
                organizationUuid
              },
              transaction
            });
            hasPaymentInThisPayrun = !!existingPayment;
            if (existingPayment) {
              paymentAmountInThisPayrun = parseFloat(existingPayment.amount) || 0;
            }
          }
          
          // ✅ FIX: Calculate remaining amount after manual payments
          // If user paid 5 manually from 10, remainingAmount = 5, so deduction should be 5, not 10
          const loanAmount = parseFloat(loan.loanAmount) || 0;
          const amountRepaid = parseFloat(loan.amountRepaid) || 0;
          const remainingAmount = loanAmount - amountRepaid;
          
          // ✅ Skip if loan already fully paid (unless it has payment in this payrun)
          // For one-time loans with payment in this payrun, we still need to show them
          // even if remainingAmount = 0 (so they can be cancelled if payrun is cancelled)
          if (remainingAmount <= 0 && !(isOneTimeLoan && hasPaymentInThisPayrun)) {
            continue; // Loan already fully paid and not in this payrun
          }
          
          // ✅ FIX: Use payment amount from LoanPayment if exists, otherwise calculate from remainingAmount
          // If payment already exists in this payrun, use that amount (for display purposes)
          // Otherwise, use minimum of instalmentAmount and remainingAmount
          if (hasPaymentInThisPayrun && paymentAmountInThisPayrun > 0) {
            instalmentAmount = paymentAmountInThisPayrun;
          } else {
            instalmentAmount = remainingAmount > 0 
              ? Math.min(instalmentAmount, remainingAmount)
              : (isOneTimeLoan && hasPaymentInThisPayrun ? instalmentAmount : 0);
          }
          
          // ✅ FIX: Check if loan already paid in this payrun
          // Only consider loan as "already paid" if payrun status is "paid"
          // If payrun is cancelled (draft/paymentDue/reject), ignore existing LoanPayment records
          let isAlreadyPaid = false;
          if (payrunUuid && payrunStatus === 'paid') {
            isAlreadyPaid = hasPaymentInThisPayrun;
          }
          
          // ✅ FIX: For one-time loans, show if:
          // 1. Has remaining instalments, OR
          // 2. Has payment in this payrun (even if remainingAmount = 0), OR
          // 3. No payment in this payrun but still has remaining amount
          const shouldShowLoan = hasRemainingInstalments || 
            (isOneTimeLoan && hasPaymentInThisPayrun) || 
            (isOneTimeLoan && !hasPaymentInThisPayrun && remainingAmount > 0);
          
          if (isLoanDisbursed && shouldShowLoan && instalmentAmount > 0) {
            const isPaused = await isLoanPausedThisMonth(loan.uuid);
            if (isPaused) instalmentAmount = 0;
            
            // ✅ Filter: Only push loan if instalmentAmount > 0
            if (instalmentAmount > 0) {
              results.push({ 
                loanUuid: loan.uuid, 
                loanName: loan.LoanName.name, 
                loanNumber: loan.loanNumber, 
                instalmentAmount, 
                remainingInstalments: loan.paidOffInstalment, 
                totalLoanAmount: loanAmount, 
                amountRepaid: amountRepaid, 
                remainingAmount: remainingAmount, // ✅ Add remainingAmount to result
                isPaused, 
                isDeductionStarted, 
                isAlreadyPaid, 
                disbursementDate: loan.disbursementDate, 
                deductionStartDate: loan.deductionStartDate, 
                isSalaryAdvance 
              });
            }
          }
        }
        
        return results;
      };

      const calculateReimbursementDetails = (reimbursements) => {
        const reimbursementDetails = [];
        let totalReimbursementAmount = 0;
        reimbursements.forEach(reimbursement => {
          const approvedAmount = parseFloat(reimbursement.approvedAmount) || 0;
          if (approvedAmount > 0) {
            reimbursementDetails.push({ reimbursementUuid: reimbursement.uuid, claimNumber: reimbursement.claimNumber, claimDate: reimbursement.claimDate, totalAmount: parseFloat(reimbursement.totalAmount) || 0, approvedAmount, status: reimbursement.status, billsCount: reimbursement.bills?.length || 0, bills: reimbursement.bills?.map(bill => ({ billUuid: bill.uuid, billNo: bill.billNo, billDate: bill.billDate, billAmount: parseFloat(bill.billAmount) || 0, remarks: bill.remarks, componentData: bill.SalaryDetailComponent?.SalaryComponentReimbursement })) || [] });
            totalReimbursementAmount += approvedAmount;
          }
        });
        return { details: reimbursementDetails, totalAmount: totalReimbursementAmount };
      };

      const loanDeductions = await calculateLoanDeductions(dataLoan);
      const totalLoanDeduction = loanDeductions.reduce((sum, loan) => sum + loan.instalmentAmount, 0);
      
      // ✅ Separate Loan and Salary Advance
      const regularLoans = loanDeductions.filter(loan => !loan.isSalaryAdvance);
      const salaryAdvances = loanDeductions.filter(loan => loan.isSalaryAdvance);
      const totalRegularLoanDeduction = regularLoans.reduce((sum, loan) => sum + loan.instalmentAmount, 0);
      const totalSalaryAdvanceDeduction = salaryAdvances.reduce((sum, loan) => sum + loan.instalmentAmount, 0);
      
      const reimbursementDetails = calculateReimbursementDetails(dataReimbursement);
      // ✅ dataPaySchedule sudah di-fetch di atas (line ~2059)

      // ✅ Fetch one-time earnings (Bonus, Commission, Gift Coupon) from SalaryDetailComponents
      // Filter by payoutDate within current month
      // Need to join with SalaryDetail to filter by employeeUuid
      const dataSalaryDetailForOneTimeEarnings = await SalaryDetail.findOne({
        where: { employeeUuid: uuid, organizationUuid },
        attributes: ['uuid'],
        transaction
      });
      
      // ✅ Determine payrun status for one-time earnings and variable pay (defined at higher scope)
      // - For draft/paymentDue payrun: fetch unused earnings (usedInPayrunUuid = null)
      // - For paid payrun: fetch used earnings (usedInPayrunUuid = payrunUuid)
      // Use payrun status to determine, not just isDraft field (because isDraft might be false even if status is draft/paymentDue)
      const isDraftOrPaymentDuePayrun = payrunStatus === null || payrunStatus === 'draft' || payrunStatus === 'paymentDue' || payrunStatus === 'reject';
      const payrunUuidForHistory = dataPayrunEmployeeSummary?.payrunUuid || null;
      
      let oneTimeEarningsComponents = [];
      if (dataSalaryDetailForOneTimeEarnings) {
        
        // ✅ Build where clause to include Custom Allowance with payoutDate (One Time Pay)
        const whereClause = {
          organizationUuid,
          salaryDetailUuid: dataSalaryDetailForOneTimeEarnings.uuid,
          salaryDetailReviseUuid: null, // Only get from active salary detail, not revise
          [Op.or]: [
            {
              type: { [Op.in]: ['Bonus', 'Commission', 'Gift Coupon'] },
              payoutDate: {
                [Op.between]: [startOfMonth, endOfMonth]
              }
            },
            {
              type: 'Custom Allowance',
              payoutDate: {
                [Op.between]: [startOfMonth, endOfMonth],
                [Op.ne]: null
              }
            }
          ],
          // ✅ FIX: Remove strict requirement for salaryComponentEarningUuid
          // Custom Allowance One Time Pay might not have earning UUID (backward compatibility)
          // salaryComponentEarningUuid: { [Op.ne]: null }, // Only get components with earning UUID
        };
        
        // ✅ For draft/paymentDue payrun: show unused one-time earnings
        // ✅ FIX: Exclude one-time earnings that have been used in ANY paid payrun
        // ✅ For paid payrun: show one-time earnings that were used in this payrun (historical record)
        if (isDraftOrPaymentDuePayrun) {
          // ✅ Show unused earnings (usedInPayrunUuid = null)
          // ✅ FIX: Also exclude earnings that have been used in paid payruns
          // Get all paid payrun UUIDs to exclude
          const paidPayruns = await Payrun.findAll({
            where: {
              organizationUuid,
              status: 'paid'
            },
            attributes: ['uuid'],
            transaction
          });
          
          const paidPayrunUuids = paidPayruns.map(p => p.uuid);
          
          if (paidPayrunUuids.length > 0) {
            // ✅ Exclude components that have been used in paid payruns
            // Show only: usedInPayrunUuid is null OR usedInPayrunUuid is not in paid payruns
            whereClause.usedInPayrunUuid = {
              [Op.or]: [
                null, // Unused earnings
                { [Op.notIn]: paidPayrunUuids } // Not used in paid payruns
              ]
            };
          } else {
            // No paid payruns yet, show all unused
            whereClause.usedInPayrunUuid = null;
          }
        } else {
          // ✅ For paid payrun: show one-time earnings that were used in this payrun (historical)
          whereClause.usedInPayrunUuid = payrunUuidForHistory; // Show earnings used in this payrun
        }
        
        const components = await SalaryDetailComponent.findAll({
          where: whereClause,
          include: [{
            model: SalaryComponentEarning,
            attributes: ['uuid', 'earningName', 'nameInPayslip', 'payType'],
            required: false // ✅ Don't require - allow components without earning (for backward compatibility)
          }],
          transaction
        });
        
        // ✅ FIX: Filter and convert to JSON
        // Only include Custom Allowance with payoutDate if payType is "One Time Pay"
        // For Bonus/Commission/Gift Coupon, include all (they don't have payType)
        oneTimeEarningsComponents = components
          .filter(component => {
            const componentJson = component.toJSON ? component.toJSON() : component;
            // If it's Custom Allowance with payoutDate, include it (it's one-time by definition)
            // ✅ FIX: Include Custom Allowance with payoutDate regardless of payType
            // The presence of payoutDate already indicates it's one-time pay
            if (componentJson.type === 'Custom Allowance' && componentJson.payoutDate) {
              // ✅ Include all Custom Allowance with payoutDate (they are one-time by definition)
              // Don't filter by payType - payoutDate is the indicator
              return true;
            }
            // For Bonus/Commission/Gift Coupon, include all (they don't have payType or earning)
            return true;
          })
          .map(component => {
          return component.toJSON ? component.toJSON() : component;
        });
      }

      if (dataPayrunEmployeeSummary) {
        const plainData = dataPayrunEmployeeSummary.toJSON();
        const shouldApplySpkAdjustment = plainData?.effectSpk !== false;

        // ✅ Fetch Employee to get citizenCategory (from Employees table, column citizenCategory)
        const employeeData = await Employee.findOne({
          where: { uuid: uuid, organizationUuid },
          attributes: ['citizenCategory'],
          transaction
        });

        const dataSalaryDetailForAllowances = await SalaryDetail.findOne({
          where: { employeeUuid: uuid, organizationUuid },
          attributes: ['fixedAllowanceMonthly', 'hraMonthly', 'dearnessAllowanceMonthly', 'conveyanceAllowanceMonthly', 'childrenEducationAllowanceMonthly', 'hostelExpenditureAllowanceMonthly', 'transportAllowanceMonthly', 'helperAllowanceMonthly', 'travellingAllowanceMonthly', 'uniformAllowanceMonthly', 'dailyAllowanceMonthly', 'cityCompensatoryAllowanceMonthly', 'overtimeAllowanceMonthly', 'telephoneAllowanceMonthly', 'fixedMedicalAllowanceMonthly', 'projectAllowanceMonthly', 'foodAllowanceMonthly', 'holidayAllowanceMonthly', 'entertainmentAllowanceMonthly', 'foodCouponMonthly', 'researchAllowanceMonthly', 'booksAndPeriodicalsAllowanceMonthly', 'fuelAllowanceMonthly', 'driverAllowanceMonthly', 'leaveTravelAllowanceMonthly', 'vehicleMaintenanceAllowanceMonthly', 'telephoneAndInternetAllowanceMonthly', 'shiftAllowanceMonthly'],
          transaction
        });

        if (dataSalaryDetailForAllowances) {
          const salaryDetailData = dataSalaryDetailForAllowances.toJSON();
          monthlyAttributesSalaryComponent.forEach(field => {
            if (field !== 'basicMonthly') plainData[field] = parseFloat(salaryDetailData[field]) || parseFloat(plainData[field]) || 0;
          });
          
        }

        // ✅ Use payrunDate instead of current month for attendance calculation
        const calculateAttendanceAdjustment = async (employeeUuid, organizationUuid, basicMonthly, paySchedule, lopDays, manualAbsentDays = null) => {
          try {
            let startDate, endDate, totalBaseDays, weekendTreatment;
            if (paySchedule?.salaryCalculation === "organization") {
              const monthStart = payrunDate.startOf("month");
              let currentDate = monthStart;
              let workingDaysCount = 0;
              while (workingDaysCount < paySchedule.orgWorkingDays) {
                const dayOfWeek = currentDate.day();
                if (dayOfWeek !== 0 && dayOfWeek !== 6) workingDaysCount++;
                if (workingDaysCount < paySchedule.orgWorkingDays) currentDate = currentDate.add(1, 'day');
              }
              startDate = monthStart.format('DD-MMM-YYYY');
              endDate = currentDate.format('DD-MMM-YYYY');
              totalBaseDays = paySchedule.orgWorkingDays;
              weekendTreatment = 'unpaid';
            } else {
              startDate = payrunDate.startOf("month").format('DD-MMM-YYYY');
              endDate = payrunDate.endOf("month").format('DD-MMM-YYYY');
              totalBaseDays = payrunDate.daysInMonth();
              weekendTreatment = 'paid';
            }
            
            const attendanceData = await ServiceReport.getEmployeeAttendanceCalendar({ startDate, endDate }, organizationUuid, employeeUuid);
            const attendanceMetrics = { totalDays: 0, presentDays: 0, weekendDays: 0, halfDays: 0, absentDays: 0, originalAbsentDays: 0, holidayDays: 0, paidLeaveDays: 0, unpaidLeaveDays: 0, paidDaysEquivalent: 0, salaryCalculationMode: paySchedule?.salaryCalculation || 'calendar', baseDays: totalBaseDays, weekendTreatment };

            Object.entries(attendanceData).forEach(([date, status]) => {
              attendanceMetrics.totalDays++;
              switch (status.status) {
                case 'present': attendanceMetrics.presentDays++; attendanceMetrics.paidDaysEquivalent += 1.0; break;
                case 'weekend': attendanceMetrics.weekendDays++; if (weekendTreatment === 'paid') attendanceMetrics.paidDaysEquivalent += 1.0; break;
                case 'holiday': attendanceMetrics.holidayDays++; attendanceMetrics.paidDaysEquivalent += 1.0; break;
                case 'paid-leave': attendanceMetrics.paidLeaveDays++; attendanceMetrics.paidDaysEquivalent += 1.0; break;
                case 'unpaid-leave': attendanceMetrics.unpaidLeaveDays++; break;
                case 'half-day': attendanceMetrics.halfDays++; attendanceMetrics.paidDaysEquivalent += 0.5; break;
                case 'no-shift-assigned': attendanceMetrics.noShiftDays = (attendanceMetrics.noShiftDays || 0) + 1; break;
                default: attendanceMetrics.unknownStatusDays = (attendanceMetrics.unknownStatusDays || 0) + 1; break;
              }
            });

            attendanceMetrics.absentDays = attendanceMetrics.totalDays - attendanceMetrics.paidDaysEquivalent;
            attendanceMetrics.originalAbsentDays = attendanceMetrics.absentDays;
            
            const paidDaysBeforeManualAdjust = attendanceMetrics.paidDaysEquivalent;

            if (manualAbsentDays !== null && manualAbsentDays !== undefined) {
              const absentDifference = attendanceMetrics.originalAbsentDays - manualAbsentDays;
              if (absentDifference > 0) {
                attendanceMetrics.paidDaysEquivalent += absentDifference;
                attendanceMetrics.absentDays = manualAbsentDays;
              }
            }

            const dailyRate = parseFloat(basicMonthly) / totalBaseDays;
            const attendanceAdjustedSalary = dailyRate * attendanceMetrics.paidDaysEquivalent;
            const salaryDeduction = parseFloat(basicMonthly) - attendanceAdjustedSalary;
            const effectiveLopDays = (lopDays && lopDays > 0) ? lopDays : 0;
            const paidDaysWithLop = attendanceMetrics.paidDaysEquivalent - effectiveLopDays;
            const adjustedBasicSalary = dailyRate * paidDaysWithLop;
            
            return { 
              originalBasicSalary: parseFloat(basicMonthly), 
              adjustedBasicSalary, 
              paidDaysBeforeManualAdjust,
              dailyRate, 
              totalDaysInMonth: totalBaseDays, 
              attendanceMetrics, 
              attendanceAdjustedSalary, 
              salaryDeduction, 
              attendanceData, 
              payScheduleInfo: { salaryCalculation: paySchedule?.salaryCalculation || 'calendar', orgWorkingDays: paySchedule?.orgWorkingDays || null, dateRange: `${startDate} to ${endDate}`, baseDays: totalBaseDays, weekendTreatment } 
            };
          } catch (error) {
            // ✅ Use payrunDate instead of current month for error fallback
            return { originalBasicSalary: parseFloat(basicMonthly), adjustedBasicSalary: parseFloat(basicMonthly), paidDaysBeforeManualAdjust: 0, dailyRate: parseFloat(basicMonthly) / payrunDate.daysInMonth(), totalDaysInMonth: payrunDate.daysInMonth(), attendanceMetrics: null, attendanceAdjustedSalary: parseFloat(basicMonthly), salaryDeduction: 0, attendanceData: null, payScheduleInfo: null };
          }
        };

        const attendanceAdjustment = await calculateAttendanceAdjustment(plainData.employeeUuid, organizationUuid, plainData.basicMonthly, dataPaySchedule, plainData.lopDays, plainData.absent);

        const calculateUnexcusedAbsentDays = (attendanceData) => {
          let unexcusedAbsentDays = 0;
          Object.entries(attendanceData || {}).forEach(([date, dayData]) => {
            if (dayData.status === 'absent' && !dayData.isLeave && !dayData.isHoliday) unexcusedAbsentDays += 1;
          });
          return unexcusedAbsentDays;
        };

        const unexcusedAbsentDays = calculateUnexcusedAbsentDays(attendanceAdjustment.attendanceData);
        const effectiveLopDays = (plainData?.lopDays && plainData.lopDays > 0) ? plainData.lopDays : 0;
        const basicAdjusted = attendanceAdjustment.adjustedBasicSalary;
        
        const fixedAllowanceMonthlyValue = parseFloat(plainData.fixedAllowanceMonthly) || 0;

        const earningsBreakdown = {
          basicMonthly: basicAdjusted,
          fixedAllowanceMonthly: fixedAllowanceMonthlyValue,
          hraMonthly: parseFloat(plainData.hraMonthly) || 0,
          dearnessAllowanceMonthly: parseFloat(plainData.dearnessAllowanceMonthly) || 0,
          conveyanceAllowanceMonthly: parseFloat(plainData.conveyanceAllowanceMonthly) || 0,
          childrenEducationAllowanceMonthly: parseFloat(plainData.childrenEducationAllowanceMonthly) || 0,
          hostelExpenditureAllowanceMonthly: parseFloat(plainData.hostelExpenditureAllowanceMonthly) || 0,
          transportAllowanceMonthly: parseFloat(plainData.transportAllowanceMonthly) || 0,
          helperAllowanceMonthly: parseFloat(plainData.helperAllowanceMonthly) || 0,
          travellingAllowanceMonthly: parseFloat(plainData.travellingAllowanceMonthly) || 0,
          uniformAllowanceMonthly: parseFloat(plainData.uniformAllowanceMonthly) || 0,
          dailyAllowanceMonthly: parseFloat(plainData.dailyAllowanceMonthly) || 0,
          cityCompensatoryAllowanceMonthly: parseFloat(plainData.cityCompensatoryAllowanceMonthly) || 0,
          overtimeAllowanceMonthly: parseFloat(plainData.overtimeAllowanceMonthly) || 0,
          telephoneAllowanceMonthly: parseFloat(plainData.telephoneAllowanceMonthly) || 0,
          fixedMedicalAllowanceMonthly: parseFloat(plainData.fixedMedicalAllowanceMonthly) || 0,
          projectAllowanceMonthly: parseFloat(plainData.projectAllowanceMonthly) || 0,
          foodAllowanceMonthly: parseFloat(plainData.foodAllowanceMonthly) || 0,
          holidayAllowanceMonthly: parseFloat(plainData.holidayAllowanceMonthly) || 0,
          entertainmentAllowanceMonthly: parseFloat(plainData.entertainmentAllowanceMonthly) || 0,
          foodCouponMonthly: parseFloat(plainData.foodCouponMonthly) || 0,
          researchAllowanceMonthly: parseFloat(plainData.researchAllowanceMonthly) || 0,
          booksAndPeriodicalsAllowanceMonthly: parseFloat(plainData.booksAndPeriodicalsAllowanceMonthly) || 0,
          fuelAllowanceMonthly: parseFloat(plainData.fuelAllowanceMonthly) || 0,
          driverAllowanceMonthly: parseFloat(plainData.driverAllowanceMonthly) || 0,
          leaveTravelAllowanceMonthly: parseFloat(plainData.leaveTravelAllowanceMonthly) || 0,
          vehicleMaintenanceAllowanceMonthly: parseFloat(plainData.vehicleMaintenanceAllowanceMonthly) || 0,
          telephoneAndInternetAllowanceMonthly: parseFloat(plainData.telephoneAndInternetAllowanceMonthly) || 0,
          shiftAllowanceMonthly: parseFloat(plainData.shiftAllowanceMonthly) || 0
        };


        // ✅ Note: grossPay will be recalculated after adding Custom Allowance Fixed Amount
        
        // ✅ Calculate one-time earnings from SalaryDetailComponents
        let oneTimeEarningsFromComponents = 0;
        const oneTimeEarningsDetails = [];
        
        // ✅ Fetch earning names for all components in batch
        // Components are already converted to JSON above (line 1645)
        const earningUuids = oneTimeEarningsComponents
          .map(c => c.salaryComponentEarningUuid)
          .filter(uuid => uuid);
        
        const earningsMap = {};
        if (earningUuids.length > 0) {
          const earnings = await SalaryComponentEarning.findAll({
            where: {
              uuid: { [Op.in]: earningUuids },
              organizationUuid
            },
            attributes: ['uuid', 'earningName', 'nameInPayslip'],
            transaction
          });
          
          earnings.forEach(earning => {
            const earningData = earning.toJSON ? earning.toJSON() : earning;
            earningsMap[earningData.uuid] = earningData;
          });
        }
        
        oneTimeEarningsComponents.forEach(component => {
          // Components are already converted to JSON above
          const amount = parseFloat(component.amount) || 0;
          oneTimeEarningsFromComponents += amount;
          
          // Get earningName from map or fallback to type
          const earningData = earningsMap[component.salaryComponentEarningUuid] || null;
          const earningName = earningData?.earningName || component.type;
          
          oneTimeEarningsDetails.push({
            uuid: component.uuid,
            type: component.type,
            amount: component.amount,
            payoutDate: component.payoutDate,
            earningName: earningName, // Use earningName if available, fallback to type
            nameInPayslip: earningData?.nameInPayslip || null
          });
        });
        
        // ✅ NEW: Fetch Variable Pay Custom Allowance earnings for this payrun
        // Show for both draft/paymentDue and paid payrun (historical record)
        let variablePayEarnings = [];
        let variablePayEarningsTotal = 0;
        if (dataSalaryDetailForOneTimeEarnings) {
          const payrunUuidForVariablePay = dataPayrunEmployeeSummary?.payrunUuid || null;
          // ✅ Fetch Variable Pay for both draft and paid payrun
          // ✅ FIX: For draft/paymentDue payrun, fetch components that are used in this payrun (usedInPayrunUuid = payrunUuid)
          // This is different from one-time earnings because Variable Pay components are created and marked immediately when saved
          // For paid payrun, also fetch components used in this payrun (historical record)
          if (payrunUuidForVariablePay) {
            // ✅ FIX: For draft payrun, fetch components with usedInPayrunUuid = payrunUuid (after save)
            // For paid payrun, also fetch components with usedInPayrunUuid = payrunUuid
            // Variable Pay components are marked with payrun UUID immediately when created/saved
            const variablePayWhereClause = {
              organizationUuid,
              salaryDetailUuid: dataSalaryDetailForOneTimeEarnings.uuid,
              type: "Custom Allowance",
              // ✅ Always fetch components used in this payrun (for both draft and paid)
              // After create/save, Variable Pay components are marked with payrun UUID
              usedInPayrunUuid: payrunUuidForVariablePay,
              salaryComponentEarningUuid: { [Op.ne]: null },
              payoutDate: null // Variable Pay doesn't have payoutDate
            };
            
            const variablePayComponents = await SalaryDetailComponent.findAll({
              where: variablePayWhereClause,
              include: [{
                model: SalaryComponentEarning,
                where: {
                  payType: "Variable Pay",
                  isActive: true
                },
                attributes: ['uuid', 'earningName', 'nameInPayslip'],
                required: true
              }],
              transaction
            });
            
            variablePayEarnings = variablePayComponents.map(comp => {
              const amount = parseFloat(comp.amount) || 0;
              variablePayEarningsTotal += amount;
              return {
                componentUuid: comp.salaryComponentEarningUuid,
                earningName: comp.SalaryComponentEarning?.earningName || comp.SalaryComponentEarning?.nameInPayslip,
                amount: amount
              };
            });
          }
        }
        
        // ✅ NEW: Fetch Fixed Pay Custom Allowance earnings (monthly custom allowances)
        let fixedPayCustomAllowances = [];
        let customAllowanceTotal = 0;
        let basicCustomAllowanceTotal = 0;
        if (dataSalaryDetailForOneTimeEarnings) {
          const fixedPayComponents = await SalaryDetailComponent.findAll({
            where: {
              organizationUuid,
              salaryDetailUuid: dataSalaryDetailForOneTimeEarnings.uuid,
              type: "Custom Allowance",
              payoutDate: null, // Fixed Pay tidak punya payoutDate
              salaryComponentEarningUuid: { [Op.ne]: null }
            },
            include: [{
              model: SalaryComponentEarning,
              where: {
                payType: "Fixed Pay",
                isActive: true
              },
              attributes: ['uuid', 'earningName', 'nameInPayslip'],
              required: true
            }],
            transaction
          });
          
          fixedPayCustomAllowances = fixedPayComponents.map(comp => {
            const amount = parseFloat(comp.amount) || 0;
            const earningName = comp.SalaryComponentEarning?.earningName || comp.SalaryComponentEarning?.nameInPayslip || '';
            
            // ✅ Pisahkan berdasarkan earningName
            if (earningName.toLowerCase().includes('basic')) {
              basicCustomAllowanceTotal += amount;
            } else {
              customAllowanceTotal += amount;
            }
            
            return {
              componentUuid: comp.salaryComponentEarningUuid,
              earningName: earningName,
              amount: amount
            };
          });
        }
        
        // ✅ FIX: Add Custom Allowance Fixed Amount to earningsBreakdown (base earnings)
        earningsBreakdown.customAllowanceMonthly = customAllowanceTotal;
        if (basicCustomAllowanceTotal > 0) {
          earningsBreakdown.basicCustomAllowanceMonthly = basicCustomAllowanceTotal;
        }
        
        // ✅ Note: fixedAllowanceMonthly is read from SalaryDetail (calculated in frontend)
        // It should be calculated as: monthlyCTC - (allEarningsMonthly + totalOneTimeEarnings + reimbursementsMonthly + spkEmployeeContributionMonthly)
        // We don't recalculate it here because we don't have all the components (one-time earnings, reimbursements, SPK) at this point
        // The value should be correct from the database (250, not 240)
        // If the value is wrong (240 instead of 250), the issue is in the frontend calculation or database save
        
        // ✅ Recalculate grossPay to include Custom Allowance Fixed Amount
        const grossPay = Object.values(earningsBreakdown).reduce((sum, val) => sum + val, 0);
        
        // ✅ FIX: Formula should be: (allEarnings.total + allReimbursements + oneTimeEarnings) - spkEmployeeContribution
        // Note: bonus/commission/leaveEncashment from PayrunEmployeeSummary are already included in oneTimeEarningsFromComponents
        // So we only need oneTimeEarningsFromComponents + variablePayEarningsTotal (variable pay is separate from one-time)
        const additionalEarnings = oneTimeEarningsFromComponents + variablePayEarningsTotal;

        const dataSpk = await StatutoryComponentSpk.findOne({ where: { organizationUuid }, transaction });

        // ✅ CONDITIONAL SPK CALCULATION BASED ON effectSpk FLAG
        // Jika effectSpk = true (default): hitung ulang SPK berdasarkan adjusted salary
        // Jika effectSpk = false: gunakan nilai original yang sudah disimpan di database
        let calculatedBenefitDetails;
        let employeeContribution;
        let employerContribution;
        let adminCharges;

        if (shouldApplySpkAdjustment) {
          // ✅ FIX: Calculate SPK based on adjusted salary (with LOP and absent adjustment)
          // Use adjustedBasicSalary which already accounts for LOP days and absent days
          const spkBaseSalary = Math.round(attendanceAdjustment.adjustedBasicSalary);
          calculatedBenefitDetails = PayrollHelper.calculateBenefitDetails(dataSpk, spkBaseSalary);
          employeeContribution = calculatedBenefitDetails.find(b => b.uuid === 'spk-employee');
          employerContribution = calculatedBenefitDetails.find(b => b.uuid === 'spk-employer');
          adminCharges = calculatedBenefitDetails.find(b => b.uuid === 'spk-admin');
        } else {
          // ✅ FIX: Calculate SPK based on ORIGINAL basic salary (without attendance adjustment)
          // Don't use stored values because they might have been updated when effectSpk was true
          // When effectSpk = false, SPK should always be calculated from original basic salary
          const originalBasicMonthly = parseFloat(plainData.basicMonthly);
          
          // Calculate SPK using original basic salary (no absent/LOP adjustment)
          calculatedBenefitDetails = PayrollHelper.calculateBenefitDetails(dataSpk, Math.round(originalBasicMonthly));
          employeeContribution = calculatedBenefitDetails.find(b => b.uuid === 'spk-employee');
          employerContribution = calculatedBenefitDetails.find(b => b.uuid === 'spk-employer');
          adminCharges = calculatedBenefitDetails.find(b => b.uuid === 'spk-admin');
        }
        
        // ✅ FIX: Gross Pay = All earnings + All Reimbursements + One Time Earnings (NO SPK deduction)
        // Note: grossPay already includes Fixed Allowance
        // SPK Employee Contribution is NOT subtracted from Gross Pay, only from Net Pay
        const spkEmployeeContribution = employeeContribution?.monthly || (parseFloat(plainData.totalEmployeeMonthly) || 0);
        
        // ✅ Get citizenCategory from Employee table (column: citizenCategory)
        const citizenshipCategoryForGrossPay = employeeData?.citizenCategory || null;
        
        // ✅ FIX: Gross Pay should NOT include SPK deduction
        // Gross Pay = Basic + Allowances (including Fixed Allowance) + One-Time Earnings + Reimbursements
        // SPK deduction is only subtracted from Net Pay, not Gross Pay
        const totalGrossPay = grossPay + oneTimeEarningsFromComponents + reimbursementDetails.totalAmount;
        
        const benefitDeductions = spkEmployeeContribution;
        const totalDeductions = benefitDeductions + totalLoanDeduction;
        const benefits = (parseFloat(plainData.totalEmployerMonthly) || 0) + benefitDeductions;
        
        // ✅ FIX: Net Pay = Gross Pay - SPK Employee Contribution - Loan Deduction
        // SPK Employee Contribution: Only deduct if citizenCategory is NOT "Foreigner"
        const citizenshipCategory = employeeData?.citizenCategory || null;
        const spkDeductionForNetPay = citizenshipCategory === "Foreigner" ? 0 : spkEmployeeContribution;
        
        // ✅ Additional Earnings Total = Variable Pay Earnings (from user input in frontend)
        const additionalEarningsTotal = variablePayEarningsTotal; // Variable Pay from user input
        
        const netPay = totalGrossPay - spkDeductionForNetPay - totalLoanDeduction + additionalEarningsTotal;

        // ✅ Backend Logging: Gross Pay & Net Pay Breakdown
        const fixedAllowanceValue = parseFloat(earningsBreakdown.fixedAllowanceMonthly || 0);
        const basicAdjustedValue = parseFloat(earningsBreakdown.basicMonthly || 0);
        const otherAllowancesTotal = Object.entries(earningsBreakdown)
          .filter(([key, val]) => key !== 'basicMonthly' && key !== 'fixedAllowanceMonthly' && key !== 'customAllowanceMonthly')
          .reduce((sum, [key, val]) => sum + (parseFloat(val) || 0), 0);
        const customAllowanceValue = parseFloat(earningsBreakdown.customAllowanceMonthly || 0);

        // ✅ Fetch nameInPayslip for monthly allowances from SalaryComponentEarning
        const monthlyAllowanceNames = {};
        const fieldToEarningTypeMap = {
          'hraMonthly': 'House Rent Allowance',
          'dearnessAllowanceMonthly': 'Dearness Allowance',
          'conveyanceAllowanceMonthly': 'Conveyance Allowance',
          'childrenEducationAllowanceMonthly': 'Children Education Allowance',
          'hostelExpenditureAllowanceMonthly': 'Hostel Expenditure Allowance',
          'transportAllowanceMonthly': 'Transport Allowance',
          'helperAllowanceMonthly': 'Helper Allowance',
          'travellingAllowanceMonthly': 'Travelling Allowance',
          'uniformAllowanceMonthly': 'Uniform Allowance',
          'dailyAllowanceMonthly': 'Daily Allowance',
          'cityCompensatoryAllowanceMonthly': 'City Compensatory Allowance',
          'overtimeAllowanceMonthly': 'Overtime Allowance',
          'telephoneAllowanceMonthly': 'Telephone Allowance',
          'fixedMedicalAllowanceMonthly': 'Fixed Medical Allowance',
          'projectAllowanceMonthly': 'Project Allowance',
          'foodAllowanceMonthly': 'Food Allowance',
          'holidayAllowanceMonthly': 'Holiday Allowance',
          'entertainmentAllowanceMonthly': 'Entertainment Allowance',
          'foodCouponMonthly': 'Food Coupon',
          'researchAllowanceMonthly': 'Research Allowance',
          'booksAndPeriodicalsAllowanceMonthly': 'Books And Periodicals Allowance',
          'fuelAllowanceMonthly': 'Fuel Allowance',
          'driverAllowanceMonthly': 'Driver Allowance',
          'leaveTravelAllowanceMonthly': 'Leave Travel Allowance',
          'vehicleMaintenanceAllowanceMonthly': 'Vehicle Maintenance Allowance',
          'telephoneAndInternetAllowanceMonthly': 'Telephone And Internet Allowance',
          'shiftAllowanceMonthly': 'Shift Allowance',
          'fixedAllowanceMonthly': 'Fixed Allowance'
        };

        // Fetch all relevant SalaryComponentEarning records
        const earningTypes = Object.values(fieldToEarningTypeMap);
        const monthlyEarnings = await SalaryComponentEarning.findAll({
          where: {
            organizationUuid,
            earningType: { [Op.in]: earningTypes },
            isActive: true
          },
          attributes: ['earningType', 'nameInPayslip', 'earningName'],
          transaction
        });

        // Create mapping: fieldName -> nameInPayslip (for payslip template) and earningName (for form display)
        const monthlyAllowanceEarningNames = {}; // For form display (earningName)
        Object.entries(fieldToEarningTypeMap).forEach(([fieldName, earningType]) => {
          const earning = monthlyEarnings.find(e => e.earningType === earningType);
          if (earning) {
            monthlyAllowanceNames[fieldName] = earning.nameInPayslip || earning.earningName || null;
            monthlyAllowanceEarningNames[fieldName] = earning.earningName || earning.nameInPayslip || null;
          }
        });

        return {
          ...plainData,
          monthlyAllowanceNames, // ✅ For payslip template (nameInPayslip)
          monthlyAllowanceEarningNames, // ✅ For form display (earningName)
          payrollCalculation: {
            employeeUuid: plainData.employeeUuid,
            employeeName: PayrollHelper.formatEmployeeName(plainData.Employee),
            paidDays: attendanceAdjustment.attendanceMetrics?.paidDaysEquivalent || plainData.paidDay || 30,
            earnings: {
              basicMonthly: basicAdjusted,
              fixedAllowance: parseFloat(plainData.fixedAllowanceMonthly) || 0,
              customAllowance: customAllowanceTotal || 0, // ✅ Total dari Fixed Pay Custom Allowance (bukan basic)
              basicCustomAllowance: basicCustomAllowanceTotal || 0, // ✅ Total dari Fixed Pay Custom Allowance dengan nama "basic"
              otherAllowances: {
                hraMonthly: parseFloat(plainData.hraMonthly) || 0,
                dearnessAllowanceMonthly: parseFloat(plainData.dearnessAllowanceMonthly) || 0,
                conveyanceAllowanceMonthly: parseFloat(plainData.conveyanceAllowanceMonthly) || 0,
                childrenEducationAllowanceMonthly: parseFloat(plainData.childrenEducationAllowanceMonthly) || 0,
                hostelExpenditureAllowanceMonthly: parseFloat(plainData.hostelExpenditureAllowanceMonthly) || 0,
                transportAllowanceMonthly: parseFloat(plainData.transportAllowanceMonthly) || 0,
                helperAllowanceMonthly: parseFloat(plainData.helperAllowanceMonthly) || 0,
                travellingAllowanceMonthly: parseFloat(plainData.travellingAllowanceMonthly) || 0,
                uniformAllowanceMonthly: parseFloat(plainData.uniformAllowanceMonthly) || 0,
                dailyAllowanceMonthly: parseFloat(plainData.dailyAllowanceMonthly) || 0,
                cityCompensatoryAllowanceMonthly: parseFloat(plainData.cityCompensatoryAllowanceMonthly) || 0,
                overtimeAllowanceMonthly: parseFloat(plainData.overtimeAllowanceMonthly) || 0,
                telephoneAllowanceMonthly: parseFloat(plainData.telephoneAllowanceMonthly) || 0,
                fixedMedicalAllowanceMonthly: parseFloat(plainData.fixedMedicalAllowanceMonthly) || 0,
                projectAllowanceMonthly: parseFloat(plainData.projectAllowanceMonthly) || 0,
                foodAllowanceMonthly: parseFloat(plainData.foodAllowanceMonthly) || 0,
                holidayAllowanceMonthly: parseFloat(plainData.holidayAllowanceMonthly) || 0,
                entertainmentAllowanceMonthly: parseFloat(plainData.entertainmentAllowanceMonthly) || 0,
                foodCouponMonthly: parseFloat(plainData.foodCouponMonthly) || 0,
                researchAllowanceMonthly: parseFloat(plainData.researchAllowanceMonthly) || 0,
                booksAndPeriodicalsAllowanceMonthly: parseFloat(plainData.booksAndPeriodicalsAllowanceMonthly) || 0,
                fuelAllowanceMonthly: parseFloat(plainData.fuelAllowanceMonthly) || 0,
                driverAllowanceMonthly: parseFloat(plainData.driverAllowanceMonthly) || 0,
                leaveTravelAllowanceMonthly: parseFloat(plainData.leaveTravelAllowanceMonthly) || 0,
                vehicleMaintenanceAllowanceMonthly: parseFloat(plainData.vehicleMaintenanceAllowanceMonthly) || 0,
                telephoneAndInternetAllowanceMonthly: parseFloat(plainData.telephoneAndInternetAllowanceMonthly) || 0,
                shiftAllowanceMonthly: parseFloat(plainData.shiftAllowanceMonthly) || 0
              },
              bonus: parseFloat(plainData.bonus) || 0,
              commission: parseFloat(plainData.commission) || 0,
              leaveEncashment: parseFloat(plainData.leaveEncashment) || 0,
            },
            grossPay: totalGrossPay,
            deductions: totalDeductions,
            taxes: 0,
            benefits,
            reimbursements: reimbursementDetails.totalAmount,
            netPay,
            lopDays: effectiveLopDays,
            unexcusedAbsentDays,
            absentDays: attendanceAdjustment.attendanceMetrics?.absentDays || 0,
            originalAbsentDays: attendanceAdjustment.attendanceMetrics?.originalAbsentDays || 0,
            originalBasicSalary: attendanceAdjustment.originalBasicSalary,
            attendanceAdjustedBasicSalary: attendanceAdjustment.adjustedBasicSalary,
            attendanceDeduction: attendanceAdjustment.salaryDeduction,
            dailyRate: attendanceAdjustment.dailyRate,
            spkCalculationBase: shouldApplySpkAdjustment 
              ? Math.round(attendanceAdjustment.dailyRate * attendanceAdjustment.attendanceMetrics.paidDaysEquivalent)
              : (plainData.totalEmployerMonthly ? 'original' : 0),
            isSpkAffectedByAttendance: shouldApplySpkAdjustment
          },
          benefitDetails: {
            components: calculatedBenefitDetails,
            employee: {
              name: employeeContribution?.name || 'SPK - Employee Contribution',
              percentage: employeeContribution?.percentage,
              description: employeeContribution?.description,
              monthly: employeeContribution?.monthly || 0
            },
            employer: {
              name: employerContribution?.name || 'SPK - Employer Contribution',
              percentage: employerContribution?.percentage,
              description: employerContribution?.description,
              monthly: employerContribution?.monthly || 0
            },
            admin: {
              name: adminCharges?.name || 'SPK Admin Charges',
              description: adminCharges?.description,
              monthly: adminCharges?.monthly || 0
            }
          },
          loanDetails: loanDeductions,
          reimbursementDetails: reimbursementDetails.details,
          totalLoanDeduction,
          totalReimbursementAmount: reimbursementDetails.totalAmount,
          oneTimeEarningsFromSalaryDetail: oneTimeEarningsDetails,
          variablePayEarnings: variablePayEarnings, // ✅ Variable Pay earnings from SalaryDetailComponent
          attendanceDetails: {
            totalDaysInMonth: attendanceAdjustment.totalDaysInMonth,
            attendanceMetrics: attendanceAdjustment.attendanceMetrics,
            dailyRate: attendanceAdjustment.dailyRate,
            attendanceData: attendanceAdjustment.attendanceData,
            payScheduleInfo: attendanceAdjustment.payScheduleInfo
          }
        };
        
        const finalResponse = {
          ...plainData,
          payrollCalculation: {
            employeeUuid: plainData.employeeUuid,
            employeeName: PayrollHelper.formatEmployeeName(plainData.Employee),
            paidDays: attendanceAdjustment.attendanceMetrics?.paidDaysEquivalent || plainData.paidDay || 30,
            earnings: {
              basicMonthly: basicAdjusted,
              fixedAllowance: parseFloat(plainData.fixedAllowanceMonthly) || 0,
              customAllowance: customAllowanceTotal || 0, // ✅ Total dari Fixed Pay Custom Allowance (bukan basic)
              basicCustomAllowance: basicCustomAllowanceTotal || 0, // ✅ Total dari Fixed Pay Custom Allowance dengan nama "basic"
              otherAllowances: {
                hraMonthly: parseFloat(plainData.hraMonthly) || 0,
                dearnessAllowanceMonthly: parseFloat(plainData.dearnessAllowanceMonthly) || 0,
                conveyanceAllowanceMonthly: parseFloat(plainData.conveyanceAllowanceMonthly) || 0,
                childrenEducationAllowanceMonthly: parseFloat(plainData.childrenEducationAllowanceMonthly) || 0,
                hostelExpenditureAllowanceMonthly: parseFloat(plainData.hostelExpenditureAllowanceMonthly) || 0,
                transportAllowanceMonthly: parseFloat(plainData.transportAllowanceMonthly) || 0,
                helperAllowanceMonthly: parseFloat(plainData.helperAllowanceMonthly) || 0,
                travellingAllowanceMonthly: parseFloat(plainData.travellingAllowanceMonthly) || 0,
                uniformAllowanceMonthly: parseFloat(plainData.uniformAllowanceMonthly) || 0,
                dailyAllowanceMonthly: parseFloat(plainData.dailyAllowanceMonthly) || 0,
                cityCompensatoryAllowanceMonthly: parseFloat(plainData.cityCompensatoryAllowanceMonthly) || 0,
                overtimeAllowanceMonthly: parseFloat(plainData.overtimeAllowanceMonthly) || 0,
                telephoneAllowanceMonthly: parseFloat(plainData.telephoneAllowanceMonthly) || 0,
                fixedMedicalAllowanceMonthly: parseFloat(plainData.fixedMedicalAllowanceMonthly) || 0,
                projectAllowanceMonthly: parseFloat(plainData.projectAllowanceMonthly) || 0,
                foodAllowanceMonthly: parseFloat(plainData.foodAllowanceMonthly) || 0,
                holidayAllowanceMonthly: parseFloat(plainData.holidayAllowanceMonthly) || 0,
                entertainmentAllowanceMonthly: parseFloat(plainData.entertainmentAllowanceMonthly) || 0,
                foodCouponMonthly: parseFloat(plainData.foodCouponMonthly) || 0,
                researchAllowanceMonthly: parseFloat(plainData.researchAllowanceMonthly) || 0,
                booksAndPeriodicalsAllowanceMonthly: parseFloat(plainData.booksAndPeriodicalsAllowanceMonthly) || 0,
                fuelAllowanceMonthly: parseFloat(plainData.fuelAllowanceMonthly) || 0,
                driverAllowanceMonthly: parseFloat(plainData.driverAllowanceMonthly) || 0,
                leaveTravelAllowanceMonthly: parseFloat(plainData.leaveTravelAllowanceMonthly) || 0,
                vehicleMaintenanceAllowanceMonthly: parseFloat(plainData.vehicleMaintenanceAllowanceMonthly) || 0,
                telephoneAndInternetAllowanceMonthly: parseFloat(plainData.telephoneAndInternetAllowanceMonthly) || 0,
                shiftAllowanceMonthly: parseFloat(plainData.shiftAllowanceMonthly) || 0
              },
              bonus: parseFloat(plainData.bonus) || 0,
              commission: parseFloat(plainData.commission) || 0,
              leaveEncashment: parseFloat(plainData.leaveEncashment) || 0,
            },
            grossPay: totalGrossPay,
            deductions: totalDeductions,
            taxes: 0,
            benefits,
            reimbursements: reimbursementDetails.totalAmount,
            netPay,
            lopDays: effectiveLopDays,
            unexcusedAbsentDays,
            absentDays: attendanceAdjustment.attendanceMetrics?.absentDays || 0,
            originalAbsentDays: attendanceAdjustment.attendanceMetrics?.originalAbsentDays || 0,
            originalBasicSalary: attendanceAdjustment.originalBasicSalary,
            attendanceAdjustedBasicSalary: attendanceAdjustment.adjustedBasicSalary,
            attendanceDeduction: attendanceAdjustment.salaryDeduction,
            dailyRate: attendanceAdjustment.dailyRate,
            spkCalculationBase: shouldApplySpkAdjustment 
              ? Math.round(attendanceAdjustment.dailyRate * attendanceAdjustment.attendanceMetrics.paidDaysEquivalent)
              : (plainData.totalEmployerMonthly ? 'original' : 0),
            isSpkAffectedByAttendance: shouldApplySpkAdjustment
          },
          benefitDetails: {
            components: calculatedBenefitDetails,
            employee: {
              name: employeeContribution?.name || 'SPK - Employee Contribution',
              percentage: employeeContribution?.percentage,
              description: employeeContribution?.description,
              monthly: employeeContribution?.monthly || 0
            },
            employer: {
              name: employerContribution?.name || 'SPK - Employer Contribution',
              percentage: employerContribution?.percentage,
              description: employerContribution?.description,
              monthly: employerContribution?.monthly || 0
            },
            admin: {
              name: adminCharges?.name || 'SPK Admin Charges',
              description: adminCharges?.description,
              monthly: adminCharges?.monthly || 0
            }
          },
          loanDetails: loanDeductions,
          reimbursementDetails: reimbursementDetails.details,
          totalLoanDeduction,
          totalReimbursementAmount: reimbursementDetails.totalAmount,
          oneTimeEarningsFromSalaryDetail: oneTimeEarningsDetails,
          attendanceDetails: {
            totalDaysInMonth: attendanceAdjustment.totalDaysInMonth,
            attendanceMetrics: attendanceAdjustment.attendanceMetrics,
            dailyRate: attendanceAdjustment.dailyRate,
            attendanceData: attendanceAdjustment.attendanceData,
            payScheduleInfo: attendanceAdjustment.payScheduleInfo
          }
        };
        
        await transaction.commit();
        return finalResponse;
      }

      const dataSalaryDetailEmployee = await SalaryDetail.findOne({
        where: { employeeUuid: uuid, organizationUuid },
        attributes: ['uuid', 'organizationUuid', 'employeeUuid', 'annualCTC', 'totalAnnual', ...monthlyAttributesSalaryComponent],
        include: [{ model: Employee, attributes: ['uuid', 'joinDate', 'firstName', 'middleName', 'lastName'] }, { model: SalaryDetailComponent, where: { type: "Reimbursements" }, required: false }],
        transaction
      });

      if (!dataSalaryDetailEmployee) { await transaction.rollback(); return null; }
      
      const checkEmployee = await Employee.findOne({ where: { uuid, organizationUuid }, transaction });
      let dataSpk = null;
      const foreignOrNull = new Set(["Foreigner", null, undefined]);
      if (!checkEmployee || foreignOrNull.has(checkEmployee?.citizenCategory)) {
        dataSpk = null;
      } else {
        dataSpk = await StatutoryComponentSpk.findOne({ where: { organizationUuid }, transaction });
        if (!dataSpk) throw new Throw().customCode(404).customMessage("SPK not found for this organization").build();
      }

      const benefitDetails = PayrollHelper.calculateBenefitDetails(dataSpk, Math.round((Number(dataSalaryDetailEmployee.annualCTC) || Number(dataSalaryDetailEmployee.totalAnnual)) / 12));
      const existingReimbursements = PayrollHelper.calculateReimbursements(dataSalaryDetailEmployee.SalaryDetailComponents);
      const totalReimbursements = existingReimbursements + reimbursementDetails.totalAmount;
      
      // ✅ Calculate one-time earnings from SalaryDetailComponents for else case
      // ✅ Convert components to JSON first (they're still Sequelize models)
      const componentsJsonElse = oneTimeEarningsComponents.map(c => c.toJSON ? c.toJSON() : c);
      
      // ✅ Fetch earning names for all components in batch
      const earningUuidsElse = componentsJsonElse
        .map(c => c.salaryComponentEarningUuid)
        .filter(uuid => uuid);
      
      const earningsMapElse = {};
      if (earningUuidsElse.length > 0) {
        const earnings = await SalaryComponentEarning.findAll({
          where: {
            uuid: { [Op.in]: earningUuidsElse },
            organizationUuid
          },
          attributes: ['uuid', 'earningName', 'nameInPayslip'],
          transaction
        });
        
        earnings.forEach(earning => {
          const earningData = earning.toJSON ? earning.toJSON() : earning;
          earningsMapElse[earningData.uuid] = earningData;
        });
      }
      
      const oneTimeEarningsDetailsElse = componentsJsonElse.map(component => {
        const earningData = earningsMapElse[component.salaryComponentEarningUuid] || null;
        const earningName = earningData?.earningName || component.type;
        
        return {
          uuid: component.uuid,
          type: component.type,
          amount: component.amount,
          payoutDate: component.payoutDate,
          earningName: earningName, // Use earningName if available, fallback to type
          nameInPayslip: earningData?.nameInPayslip || null
        };
      });
      
      const payrollSummary = PayrollHelper.calculatePayrollSummary(dataSalaryDetailEmployee, benefitDetails, totalReimbursements, totalLoanDeduction);
      await transaction.commit();

      const resultElse = {
        ...dataSalaryDetailEmployee.toJSON(),
        payrollCalculation: PayrollHelper.formatPayrollCalculation(dataSalaryDetailEmployee, payrollSummary),
        benefitDetails: PayrollHelper.formatBenefitDetails(dataSpk, benefitDetails),
        loanDetails: loanDeductions,
        reimbursementDetails: reimbursementDetails.details,
        totalLoanDeduction,
        totalReimbursementAmount: reimbursementDetails.totalAmount,
        oneTimeEarningsFromSalaryDetail: oneTimeEarningsDetailsElse,
        variablePayEarnings: [] // ✅ Empty for else case (no payrun summary)
      };
      
      return resultElse;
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
      const { data, earnings, lopDays, absentDays, originalAbsent, effectSpk } = input;

      // ✅ BACKEND VALIDATION: Validate absent override
      if (absentDays !== null && absentDays !== undefined) {
        let originalAbsentDays = originalAbsent;
        
        if (!originalAbsentDays) {
          originalAbsentDays = data?.payrollCalculation?.originalAbsentDays || 
                              data?.attendanceDetails?.attendanceMetrics?.originalAbsentDays;
          
          if (!originalAbsentDays) {
            const existingSummary = await PayrunEmployeeSummary.findOne({
              where: { 
                employeeUuid: uuid, 
                organizationUuid,
                payrunUuid: payrunUuid || data?.payrunUuid
              },
              attributes: ['originalAbsent'],
              transaction
            });
            originalAbsentDays = existingSummary?.originalAbsent;
          }
        }
        
        if (originalAbsentDays && parseFloat(absentDays) > parseFloat(originalAbsentDays)) {
          throw new Throw()
            .customCode(400)
            .customMessage(
              `Invalid absent days: ${absentDays} exceeds original absent days ${originalAbsentDays}. ` +
              `You can only reduce absent days, not increase them.`
            )
            .build();
        }
        
        if (parseFloat(absentDays) < 0) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Invalid absent days: ${absentDays}. Absent days cannot be negative.`)
            .build();
        }
      }
      
      // ✅ FIX: Define finalPayrunUuid BEFORE processing loans to ensure consistency
      const finalPayrunUuid = payrunUuid || data.payrunUuid || null;
      
      // ✅ Process loan details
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

        // ✅ FIX: Check if loan payment already exists for this payrun using consistent finalPayrunUuid
        const existingLoanPayment = await LoanPayment.findOne({
          where: {
            organizationUuid,
            loanUuid: el.loanUuid,
            employeeUuid: dataLoan.Employee?.uuid,
            payrunUuid: finalPayrunUuid // ✅ Use finalPayrunUuid consistently
          },
          transaction
        });

        // ✅ FIX: If loan payment already exists, skip creating a new one AND skip updating paidOffInstalment
        if (existingLoanPayment) {
          continue; // Skip - loan payment already exists for this payrun
        }

        // ✅ FIX: Calculate remaining amount after manual payments
        // This ensures we don't deduct more than what's remaining
        const loanAmount = parseFloat(dataLoan.loanAmount) || 0;
        const amountRepaid = parseFloat(dataLoan.amountRepaid) || 0;
        const remainingAmount = loanAmount - amountRepaid;
        
        // ✅ Skip if loan already fully paid
        if (remainingAmount <= 0) {
          continue; // Loan already fully paid
        }
        
        // ✅ FIX: Use minimum of el.instalmentAmount and remainingAmount
        // This handles partial payments correctly
        const paymentAmount = Math.min(parseFloat(el.instalmentAmount) || 0, remainingAmount);
        
        // ✅ Skip if payment amount is 0 or negative
        if (paymentAmount <= 0) {
          continue;
        }

        // Check if we can create a new loan payment
        const paidCount = await LoanPayment.count({
          where: {
            loanUuid: el.loanUuid,
            organizationUuid
          },
          transaction
        });
        const nextInstalment = paidCount + 1;
        
        // If next instalment exceeds maximum, skip (don't throw error - this might be a modify operation)
        if (nextInstalment > dataLoan.paidOffInstalment) {
          continue;
        }

        // ✅ FIX: Only create LoanPayment and update paidOffInstalment if we're actually creating a new payment
        await LoanPayment.create({
          organizationUuid,
          loanUuid: el.loanUuid,
          employeeUuid: dataLoan.Employee?.uuid,
          payDate: dayjs().format("YYYY-MM-DD"),
          instalment: nextInstalment,
          payrunUuid: finalPayrunUuid, // ✅ Use finalPayrunUuid consistently
          amount: paymentAmount // ✅ Use adjusted paymentAmount instead of el.instalmentAmount
        }, { transaction });
        
        // ✅ FIX: Only update paidOffInstalment if we actually created a new LoanPayment
        dataLoan.amountRepaid = (Number(dataLoan.amountRepaid) || 0) + Number(paymentAmount);
        dataLoan.paidOffInstalment = dataLoan?.paidOffInstalment - 1;
        await dataLoan.save({ transaction });
      }
      
      // ✅ NEW: Handle Variable Pay Custom Allowance earnings
      // Save to SalaryDetailComponent (similar to One Time Pay pattern)
      if (earnings && Array.isArray(earnings)) {
        // Get employee's salaryDetailUuid
        const salaryDetail = await SalaryDetail.findOne({
          where: { employeeUuid: uuid, organizationUuid },
          attributes: ['uuid'],
          transaction
        });
        
        if (salaryDetail && finalPayrunUuid) {
          // ✅ FIX: Get Variable Pay components that should be deleted
          // 1. Components already used in this payrun (usedInPayrunUuid = finalPayrunUuid)
          // 2. Components with usedInPayrunUuid = null (orphaned from deleted payruns)
          const existingVariablePayComponentsInPayrun = await SalaryDetailComponent.findAll({
            where: {
              organizationUuid,
              salaryDetailUuid: salaryDetail.uuid,
              type: "Custom Allowance",
              usedInPayrunUuid: finalPayrunUuid,
              salaryComponentEarningUuid: { [Op.ne]: null }
            },
            include: [{
              model: SalaryComponentEarning,
              where: {
                payType: "Variable Pay",
                isActive: true
              },
              attributes: ['uuid'],
              required: true
            }],
            transaction
          });
          
          // ✅ FIX: Also get orphaned Variable Pay components (usedInPayrunUuid = null)
          // These are leftover from deleted payruns and should be cleaned up
          const orphanedVariablePayComponents = await SalaryDetailComponent.findAll({
            where: {
              organizationUuid,
              salaryDetailUuid: salaryDetail.uuid,
              type: "Custom Allowance",
              usedInPayrunUuid: null,
              salaryComponentEarningUuid: { [Op.ne]: null }
            },
            include: [{
              model: SalaryComponentEarning,
              where: {
                payType: "Variable Pay",
                isActive: true
              },
              attributes: ['uuid'],
              required: true
            }],
            transaction
          });
          
          // Combine both lists
          const existingVariablePayComponents = [
            ...existingVariablePayComponentsInPayrun,
            ...orphanedVariablePayComponents
          ];
          
          // ✅ FIX: Only delete Variable Pay earnings that are not in the new earnings array
          // This ensures existing Variable Pay earnings are preserved if not explicitly removed
          const newVariablePayComponentUuids = [];
          if (earnings && Array.isArray(earnings)) {
            for (const earning of earnings) {
              // Skip old hardcode earnings (bonus/commission/leaveEncashment)
              if (earning.type && ['bonus', 'commission', 'leaveEncashment'].includes(earning.type)) {
                continue;
              }
              
              // Collect Variable Pay component UUIDs from new earnings
              if (earning.componentUuid && earning.amount) {
                const amount = parseFloat(earning.amount) || 0;
                if (amount > 0) {
                  // Verify component is Variable Pay
                  const component = await SalaryComponentEarning.findOne({
                    where: {
                      uuid: earning.componentUuid,
                      organizationUuid,
                      earningType: "Custom Allowance",
                      payType: "Variable Pay",
                      isActive: true
                    },
                    transaction
                  });
                  
                  if (component) {
                    newVariablePayComponentUuids.push(earning.componentUuid);
                  }
                }
              }
            }
          }
          
          // Delete Variable Pay earnings that are NOT in the new earnings array
          // This includes:
          // 1. Components already used in this payrun but not in new earnings
          // 2. Orphaned components (usedInPayrunUuid = null) - these should always be deleted
          if (existingVariablePayComponents.length > 0) {
            const existingVariablePayComponentUuids = existingVariablePayComponents.map(comp => comp.salaryComponentEarningUuid);
            const componentUuidsToDelete = existingVariablePayComponentUuids.filter(uuid => !newVariablePayComponentUuids.includes(uuid));
            
            if (componentUuidsToDelete.length > 0) {
              const componentsToDelete = existingVariablePayComponents.filter(comp => 
                componentUuidsToDelete.includes(comp.salaryComponentEarningUuid)
              );
              const uuidsToDelete = componentsToDelete.map(comp => comp.uuid);
              
              await SalaryDetailComponent.destroy({
                where: {
                  uuid: { [Op.in]: uuidsToDelete },
                  organizationUuid
                },
                transaction
              });
            }
          }
          
          // Create/Update Variable Pay earnings
          if (earnings && Array.isArray(earnings)) {
          for (const earning of earnings) {
            // Skip old hardcode earnings (bonus/commission/leaveEncashment)
            if (earning.type && ['bonus', 'commission', 'leaveEncashment'].includes(earning.type)) {
              continue; // Handle via old method in PayrunEmployeeSummary
            }
            
            // ✅ Handle Variable Pay Custom Allowance
            if (earning.componentUuid && earning.amount) {
              const amount = parseFloat(earning.amount) || 0;
              if (amount > 0) {
                // Verify component is Variable Pay
                const component = await SalaryComponentEarning.findOne({
                  where: {
                    uuid: earning.componentUuid,
                    organizationUuid,
                    earningType: "Custom Allowance",
                    payType: "Variable Pay",
                    isActive: true
                  },
                  transaction
                });
                
                if (component) {
                    // Check if this Variable Pay earning already exists
                    const existingComponent = await SalaryDetailComponent.findOne({
                      where: {
                        organizationUuid,
                        salaryDetailUuid: salaryDetail.uuid,
                        salaryComponentEarningUuid: earning.componentUuid,
                        type: "Custom Allowance",
                        usedInPayrunUuid: finalPayrunUuid
                      },
                      transaction
                    });
                    
                    if (existingComponent) {
                      // Update existing Variable Pay earning
                      await existingComponent.update({
                        amount: amount.toString()
                      }, { transaction });
                    } else {
                      // Create new Variable Pay earning
                      await SalaryDetailComponent.create({
                        organizationUuid,
                        salaryDetailUuid: salaryDetail.uuid,
                        salaryComponentEarningUuid: earning.componentUuid,
                        amount: amount.toString(),
                        type: "Custom Allowance",
                        // ✅ Mark as used in this payrun
                        usedInPayrunUuid: finalPayrunUuid
                      }, { transaction });
                    }
                  }
                }
              }
            }
          }
        }
      }
      
      // ✅ CRITICAL FIX: Extract benefitDetails dari data.benefitDetails
      // Data yang dikirim dari frontend sudah dihitung di getDetailEmployeePayrun
      // Ketika effectSpk = false, benefitDetails sudah dihitung berdasarkan original basic salary
      // Jadi gunakan nilai dari data.benefitDetails yang sudah benar
      let benefitDetailsForPayload = {
        admin: data?.benefitDetails?.admin?.monthly || data?.benefitDetails?.admin || 0,
        totalEmployeeMonthly: data?.benefitDetails?.employee?.monthly || data?.benefitDetails?.totalEmployeeMonthly || 0,
        totalEmployerMonthly: data?.benefitDetails?.employer?.monthly || data?.benefitDetails?.totalEmployerMonthly || 0,
      };

      // ✅ FIX: Ketika effectSpk = false, gunakan nilai dari data.benefitDetails yang sudah dihitung
      // di getDetailEmployeePayrun berdasarkan original basic salary
      // Jangan ambil dari database karena mungkin sudah di-update sebelumnya
      if (effectSpk === false) {
        // Use values from data.benefitDetails which are already calculated correctly
        // based on original basic salary in getDetailEmployeePayrun
        if (data?.benefitDetails?.admin?.monthly !== undefined || data?.benefitDetails?.admin !== undefined) {
          benefitDetailsForPayload.admin = data?.benefitDetails?.admin?.monthly || data?.benefitDetails?.admin || 0;
        }
        if (data?.benefitDetails?.employee?.monthly !== undefined || data?.benefitDetails?.totalEmployeeMonthly !== undefined) {
          benefitDetailsForPayload.totalEmployeeMonthly = data?.benefitDetails?.employee?.monthly || data?.benefitDetails?.totalEmployeeMonthly || 0;
        }
        if (data?.benefitDetails?.employer?.monthly !== undefined || data?.benefitDetails?.totalEmployerMonthly !== undefined) {
          benefitDetailsForPayload.totalEmployerMonthly = data?.benefitDetails?.employer?.monthly || data?.benefitDetails?.totalEmployerMonthly || 0;
        }
      }
      
      const payrunSummaryPayload = PayrollHelper.createPayrunSummaryPayload(
        organizationUuid, 
        uuid, 
        data,
        earnings,
        benefitDetailsForPayload,  // ✅ Pass extracted benefitDetails
        finalPayrunUuid
      );
      
      const dataPayrun = await Payrun.findByPk(finalPayrunUuid, { transaction });
      payrunSummaryPayload.lopDays = lopDays;
      payrunSummaryPayload.paymentDate = dataPayrun?.paymentDate;
      
      // ✅ Save effectSpk
      if (effectSpk !== null && effectSpk !== undefined) {
        payrunSummaryPayload.effectSpk = effectSpk;
      }
      
      // ✅ FIX: Save oneTimeEarningsFromSalaryDetail to database
      // This is needed for marking one-time earnings as used when payrun becomes paid
      if (data?.oneTimeEarningsFromSalaryDetail && Array.isArray(data.oneTimeEarningsFromSalaryDetail)) {
        payrunSummaryPayload.oneTimeEarningsFromSalaryDetail = data.oneTimeEarningsFromSalaryDetail;
      }
      
      const existingSummary = await PayrunEmployeeSummary.findOne({
        where: { 
          employeeUuid: uuid, 
          organizationUuid,
          payrunUuid: finalPayrunUuid
        },
        transaction
      });
      
      if (originalAbsent !== null && originalAbsent !== undefined) {
        payrunSummaryPayload.originalAbsent = parseFloat(originalAbsent);
      } else if (!existingSummary?.originalAbsent) {
        const calculatedOriginalAbsent = data?.payrollCalculation?.originalAbsentDays || 
                                        data?.attendanceDetails?.attendanceMetrics?.originalAbsentDays || 
                                        data?.attendanceDetails?.attendanceMetrics?.absentDays || 0;
        payrunSummaryPayload.originalAbsent = parseFloat(calculatedOriginalAbsent);
      }
      
      if (absentDays !== null && absentDays !== undefined) {
        payrunSummaryPayload.absent = parseFloat(absentDays);
      } else {
        payrunSummaryPayload.absent = null;
      }
      
      let result;
      const wasDraft = existingSummary ? (existingSummary.isDraft !== false) : true; // Check if it was draft before (default to true for new records)
      
      // ✅ FIX: Determine willBeDraft based on payrun status, not just existingTransaction
      // If payrun status is "paid", then isDraft = false
      // Otherwise (draft/paymentDue), keep isDraft = true
      let willBeDraft = true; // Default to true (draft)
      if (dataPayrun) {
        // Check payrun status from database
        const payrunStatus = dataPayrun.status;
        if (payrunStatus === 'paid') {
          willBeDraft = false; // If payrun is paid, then isDraft = false
        } else {
          willBeDraft = true; // If payrun is draft/paymentDue, keep isDraft = true
        }
      } else if (finalPayrunUuid) {
        // If dataPayrun is not available, check from database
        const payrunFromDb = await Payrun.findOne({
          where: { uuid: finalPayrunUuid, organizationUuid },
          attributes: ['status'],
          transaction
        });
        if (payrunFromDb && payrunFromDb.status === 'paid') {
          willBeDraft = false;
        }
      }
      
      if (existingSummary) {
        payrunSummaryPayload.isDraft = willBeDraft;
        result = await existingSummary.update({
          ...payrunSummaryPayload,
          basic: parseFloat(data.payrollCalculation?.earnings?.basicMonthly) || 0,
        }, { transaction });
      } else {
        payrunSummaryPayload.isDraft = willBeDraft;
        result = await PayrunEmployeeSummary.create(payrunSummaryPayload, { transaction });
      }
      
      // ✅ FIX: Don't mark one-time earnings as "used" in createDetailEmployeePayrun
      // Marking will be done in modifyPayrun when status changes from "paymentDue" to "paid"
      // This ensures one-time earnings are only marked when payrun is actually paid, not during draft saves
      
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
        // If payrunUuid is provided, search for restriction with that payrunUuid
        // Otherwise, search for restriction without payrunUuid (general restriction)
        const whereClause = {
          organizationUuid,
          employeeUuid: uuid,
        };

        if (input?.payrunUuid) {
          whereClause.payrunUuid = input.payrunUuid;
        } else {
          whereClause.payrunUuid = null;
        }

        const checkPayrun = await PayRunRestriction.findOne({
          where: whereClause,
          transaction,
        });
  
        if (checkPayrun) {
          await checkPayrun.update(
            {
              ...input,
              payrunUuid: input?.payrunUuid || null, // Ensure payrunUuid is set correctly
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
              payrunUuid: input?.payrunUuid || null, // Ensure payrunUuid is set correctly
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
      // ✅ FIX: Cari payrun dengan paymentDate di bulan yang sama dengan input.paymentDate
      const inputPaymentDate = dayjs(input.paymentDate);
      const monthStart = inputPaymentDate.startOf('month').toDate();
      const monthEnd = inputPaymentDate.endOf('month').toDate();
      
      // ✅ FIX: Cari semua payrun draft/paymentDue untuk bulan tersebut (bukan hanya yang pertama)
      const existingPayruns = await Payrun.findAll({
        where: {
          organizationUuid,
          paymentDate: {
            [Op.between]: [monthStart, monthEnd]
          },
          status: {
            [Op.in]: ['draft', 'paymentDue'] // Hanya ambil yang belum paid
          }
        },
        order: [['createdAt', 'DESC']],
        transaction
      });

      let checkPayrun = null;
      
      // ✅ FIX: Pilih payrun yang paling baru dan punya data (numberEmployees > 0)
      // Jika tidak ada yang punya data, pilih yang paling baru
      if (existingPayruns.length > 0) {
        // Prioritaskan payrun yang sudah punya data
        checkPayrun = existingPayruns.find(p => p.numberEmployees > 0) || existingPayruns[0];
        
        // ✅ FIX: Hapus semua payrun draft yang kosong (numberEmployees = 0) kecuali yang akan di-update
        // Ini untuk mencegah duplicate payrun, terutama saat user click create multiple times
        for (const payrun of existingPayruns) {
          if (payrun.uuid !== checkPayrun.uuid && payrun.numberEmployees === 0) {
            // Hapus payrun draft yang kosong beserta data employee summary-nya
            await PayrunEmployeeSummary.destroy({
              where: { payrunUuid: payrun.uuid },
              transaction
            });
            await payrun.destroy({ transaction });
          }
        }
        
        // ✅ FIX: Jika checkPayrun kosong dan input punya data, hapus checkPayrun yang kosong juga
        // Ini untuk case: ada payrun kosong yang dipilih, tapi input punya data
        if (checkPayrun && checkPayrun.numberEmployees === 0 && input.numberEmployees > 0) {
          // Hapus payrun kosong yang dipilih, akan create payrun baru
          await PayrunEmployeeSummary.destroy({
            where: { payrunUuid: checkPayrun.uuid },
            transaction
          });
          await checkPayrun.destroy({ transaction });
          checkPayrun = null; // Set ke null agar create payrun baru
        }
      }

      let newPayrun;
      if (checkPayrun) {
        // ✅ Update existing draft/paymentDue payrun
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
        // ✅ Create new payrun jika belum ada untuk bulan tersebut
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

      // ✅ OPTIMIZATION: Fetch all existing summaries in one query instead of loop
      const existingSummaries = await PayrunEmployeeSummary.findAll({
        where: { 
          employeeUuid: {
            [Op.in]: employeeUuids
          },
          organizationUuid,
          payrunUuid: payrunUuid
        },
        transaction
      });
      
      // Create a map for quick lookup
      const existingSummaryMap = new Map();
      existingSummaries.forEach(summary => {
        existingSummaryMap.set(summary.employeeUuid, summary);
      });

      // ✅ OPTIMIZATION: Parallelize getDetailEmployeePayrun calls (uses its own transaction)
      // ✅ FIX: Pass payrunMonth to getDetailEmployeePayrun to ensure correct month data
      // ✅ FIX: Period month = payment date - 1 month (payment date is usually in the next month)
      // Example: paymentDate = 2026-01-04 → period = December 2025
      const periodMonth = inputPaymentDate.subtract(1, 'month').format('MMMM-YYYY'); // "December-2025"
      
      const employeeDetailPromises = employees.map(employee => 
        this.getDetailEmployeePayrun(organizationUuid, employee.uuid, periodMonth)
      );
      const employeeDetailResults = await Promise.all(employeeDetailPromises);

      // ✅ Process employees sequentially for createDetailEmployeePayrun (uses shared transaction)
      for (let i = 0; i < employees.length; i++) {
        const employee = employees[i];
        const employeeDetailData = employeeDetailResults[i];
        const existingSummary = existingSummaryMap.get(employee.uuid);
        
        if (existingSummary) {
          // ✅ PRESERVE: Extract existing earnings, LOP, and absent overrides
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

          // ✅ PRESERVE: Extract LOP days and absent override
          const existingLopDays = existingSummary.lopDays || 0;
          const existingAbsent = existingSummary.absent; // Can be null
          const existingOriginalAbsent = existingSummary.originalAbsent; // Can be null

          if (employeeDetailData) {
            const employeePayrunInput = {
              data: employeeDetailData,
              earnings: existingEarnings,
              lopDays: existingLopDays, // ✅ Pass existing LOP
              absentDays: existingAbsent, // ✅ Pass existing absent override
              originalAbsent: existingOriginalAbsent // ✅ Pass existing original absent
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
          // ✅ NEW EMPLOYEE: No existing data to preserve
          if (employeeDetailData) {
            const employeePayrunInput = {
              data: employeeDetailData,
              earnings: [],
              lopDays: 0, // Default
              absentDays: null, // No override yet
              originalAbsent: null // Will be set by createDetailEmployeePayrun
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
      return 'Payrun created successfully with preserved earnings, LOP, and absent overrides';
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modifyPayrun(input, organizationUuid, uuid, auth) {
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
                const existingLoanPayment = await LoanPayment.findOne({
                  where: {
                    loanUuid: loan.uuid,
                    employeeUuid: loan.employeeUuid
                  }
                });
                const totalPyamentInstalmentUser = existingLoanPayment?.length || 0;

                loan.amountRepaid = Math.max(
                  (Number(loan.amountRepaid) || 0) - Number(lp.amount || 0),
                  0
                );
                
                const loanAmount = parseFloat(loan.loanAmount) || 0;
                const instalmentAmount = parseFloat(loan.instalmentAmount) || 0;
                
                const maxPaidOffInstalment = loanAmount && instalmentAmount && instalmentAmount > 0
                  ? Math.ceil(loanAmount / instalmentAmount)
                  : 1;
                
                if (loan.paidOffInstalment <= maxPaidOffInstalment - totalPyamentInstalmentUser) {
                  loan.paidOffInstalment = (loan.paidOffInstalment || 0) + 1;
                }
                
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
            const monthData = await PayrunEmployeeSummary.findAll({
              where: {
                payrunUuid: lastPayrun.uuid,
                isDraft: false,
              },
              transaction,
            });
            for (const item of monthData) {
              item.isDraft = true;
              await item.save({ transaction });
            }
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
      }

      if (checkPayrun.status === "paymentDue") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Payroll Run',
          'Pay'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Pay Payrun`)
            .build();
        }
      } else {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Payroll Run',
          'Edit'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Edit Payrun`)
            .build();
        }
      }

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

        // ✅ UPDATE: Auto-create employee payrun detail dengan simulate manual flow
        if(checkPayrun.status === "paymentDue"){
          const payrollArray = input?.data?.payroll || [];
          const listEmployees = input?.data?.listEmployees || [];
          
          for (const item of payrollArray) {
            try {
              // ✅ Get existing summary to preserve absentDays and lopDays
              const existingSummary = await PayrunEmployeeSummary.findOne({
                where: {
                  employeeUuid: item?.employeeUuid,
                  organizationUuid,
                  payrunUuid: checkPayrun.uuid
                },
                transaction
              });

              // ✅ Find corresponding employee in listEmployees to get attendanceMetrics
              const employeeDetail = listEmployees.find(emp => emp.employeeUuid === item?.employeeUuid);
              const originalAbsentDaysFromPayload = employeeDetail?.attendanceMetrics?.originalAbsentDays;

              // ✅ FIX: Pass payrunMonth to getDetailEmployeePayrun based on checkPayrun.paymentDate
              // Format: "December-2025" (monthName-year)
              const payrunMonthForDetail = checkPayrun.paymentDate 
                ? dayjs(checkPayrun.paymentDate).format('MMMM-YYYY')
                : null;

              const data = await this.getDetailEmployeePayrun(organizationUuid, item?.employeeUuid, payrunMonthForDetail);
              
              // ✅ Extract benefitDetails dari data yang sudah calculated
              const benefitDetails = {
                admin: data?.benefitDetails?.admin?.monthly || data?.benefitDetails?.admin || 0,
                totalEmployeeMonthly: data?.benefitDetails?.employee?.monthly || data?.benefitDetails?.totalEmployeeMonthly || 0,
                totalEmployerMonthly: data?.benefitDetails?.employer?.monthly || data?.benefitDetails?.totalEmployerMonthly || 0,
              };
              
              // ✅ Get existing Variable Pay earnings from database
              let existingVariablePayEarnings = [];
              if (data?.variablePayEarnings && Array.isArray(data.variablePayEarnings)) {
                existingVariablePayEarnings = data.variablePayEarnings.map(vpEarning => ({
                  componentUuid: vpEarning.componentUuid,
                  amount: vpEarning.amount?.toString() || "0"
                }));
              }
              
              // ✅ Combine hardcode earnings with existing Variable Pay earnings
              const earnings = [
                {type: "bonus", amount: item?.bonus || 0},
                {type: "commission", amount: item?.commission || 0},
                {type: "leaveEncashment", amount: item?.leaveEncashment || 0},
                ...existingVariablePayEarnings // ✅ Include existing Variable Pay earnings
              ];
              
              // ✅ Preserve existing absentDays and lopDays if they exist
              const preservedLopDays = existingSummary?.lopDays !== null && existingSummary?.lopDays !== undefined 
                ? existingSummary.lopDays 
                : (employeeDetail?.lopDays || item?.lopDays || 0);
              
              // ✅ Get absentDays from listEmployees.attendanceMetrics first, then from existingSummary
              const absentDaysFromPayload = employeeDetail?.attendanceMetrics?.absentDays;
              const preservedAbsentDays = existingSummary?.absent !== null && existingSummary?.absent !== undefined
                ? existingSummary.absent
                : (absentDaysFromPayload !== null && absentDaysFromPayload !== undefined
                  ? absentDaysFromPayload
                  : (item?.absentDays || null));
              
              // ✅ Use originalAbsentDays from payload first, then from existingSummary, then from data
              const preservedOriginalAbsent = originalAbsentDaysFromPayload !== null && originalAbsentDaysFromPayload !== undefined
                ? originalAbsentDaysFromPayload
                : (existingSummary?.originalAbsent !== null && existingSummary?.originalAbsent !== undefined
                  ? existingSummary.originalAbsent
                  : null);
              
              const preservedEffectSpk = existingSummary?.effectSpk !== null && existingSummary?.effectSpk !== undefined
                ? existingSummary.effectSpk
                : (item?.effectSpk ?? true);
              
              const formData = {
                data,
                earnings,
                lopDays: preservedLopDays,
                absentDays: preservedAbsentDays,
                originalAbsent: preservedOriginalAbsent,
                effectSpk: preservedEffectSpk,
                paidDays: item?.paidDays || 30,
              };
              
              await this.createDetailEmployeePayrun(formData, organizationUuid, item?.employeeUuid, checkPayrun.uuid, transaction);
              
            } catch (error) {
              throw error;
            }
          }
        }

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
          }
        } else {
          if (payrunRecordPaymentData) {
            await checkPayrunRecordPayment.update(payrunRecordPaymentData, { transaction });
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

      // ✅ Update isDraft when payrun status changes
      // When payrun is marked as paid, set isDraft = false
      // When payrun is moved back to paymentDue, set isDraft = true
      if (checkPayrun.status === 'paid') {
        // Update all PayrunEmployeeSummaries to isDraft = false when payrun is paid
        await PayrunEmployeeSummary.update(
          { isDraft: false },
          {
            where: {
              payrunUuid: checkPayrun.uuid,
              organizationUuid
            },
            transaction
          }
        );
      } else if (checkPayrun.status === 'paymentDue' && oldStatusPayrun === 'paid') {
        // Update all PayrunEmployeeSummaries to isDraft = true when payrun is moved back from paid
        await PayrunEmployeeSummary.update(
          { isDraft: true },
          {
            where: {
              payrunUuid: checkPayrun.uuid,
              organizationUuid
            },
            transaction
          }
        );
      }

      // ✅ FIX: Mark one-time earnings as "used" ONLY when status changes from "paymentDue" to "paid"
      // Don't mark if payrun was already paid before (oldStatusPayrun === 'paid')
      // Only mark when status actually changes to "paid" for the first time
      if (checkPayrun.status === 'paid' && oldStatusPayrun === 'paymentDue') {
        // Get all PayrunEmployeeSummaries for this payrun
        const payrunSummaries = await PayrunEmployeeSummary.findAll({
          where: {
            payrunUuid: checkPayrun.uuid,
            organizationUuid
          },
          transaction
        });

        // For each employee in the payrun, mark their one-time earnings as used
        for (const summary of payrunSummaries) {
          // Get the employee's salary detail
          const salaryDetail = await SalaryDetail.findOne({
            where: {
              employeeUuid: summary.employeeUuid,
              organizationUuid
            },
            attributes: ['uuid'],
            transaction
          });

          if (salaryDetail) {
            // ✅ FIX: Mark one-time earnings based on UUID from oneTimeEarningsFromSalaryDetail
            // Parse oneTimeEarningsFromSalaryDetail from PayrunEmployeeSummary
            // This ensures we only mark components that were actually used in this payrun
            const summaryData = summary.toJSON ? summary.toJSON() : summary;
            const oneTimeEarningsFromSalaryDetail = summaryData.oneTimeEarningsFromSalaryDetail || [];
            
            // Extract UUIDs of one-time earnings that were used in this payrun
            const oneTimeEarningUuids = oneTimeEarningsFromSalaryDetail
              .map(item => item.uuid)
              .filter(uuid => uuid != null);

            // Mark only components with UUIDs that were used in this payrun
            if (oneTimeEarningUuids.length > 0) {
              await SalaryDetailComponent.update(
                { usedInPayrunUuid: checkPayrun.uuid },
                {
                  where: {
                    organizationUuid,
                    salaryDetailUuid: salaryDetail.uuid,
                    uuid: { [Op.in]: oneTimeEarningUuids },
                    usedInPayrunUuid: null // Only mark if not already marked
                  },
                  transaction
                }
              );
            }
          }
        }
      }

      await transaction.commit();

      const messages = {
        "draft": "Payrun moved to payment due successfully",
        "paymentDue": "Payrun marked as paid successfully",
        "reject": "Payrun moved to payment due successfully"
      };

      return messages[oldStatusPayrun] || "Payrun updated successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deletePayrun(organizationsUuid, uuid) {
     const transaction = await sequelize.transaction();
    try {
        const payrun = await Payrun.findOne({
            where: {
                uuid: uuid,
                organizationUuid: organizationsUuid
            },
            transaction: transaction
        });

        if (!payrun) {
            await transaction.rollback();
            throw new Error("Payrun not found or does not belong to the organization");
        }

        // ✅ 1. Restore loan data BEFORE deleting LoanPayments
        // Get paymentDate from payrun for one-time earnings filter
        const payrunPaymentDate = payrun.paymentDate;
        const payrunMonthStart = dayjs(payrunPaymentDate).startOf("month").toDate();
        const payrunMonthEnd = dayjs(payrunPaymentDate).endOf("month").toDate();
        
        // ✅ FIX: Get ALL LoanPayments for this payrun (no payDate filter)
        // We need to restore all loans regardless of payDate because they were all created for this payrun
        const loanPaymentsToDelete = await LoanPayment.findAll({
            where: { 
                payrunUuid: uuid
            },
            transaction: transaction
        });

        // Group by loanUuid and calculate totals
        const loanRestoreMap = {};
        loanPaymentsToDelete.forEach(loanPayment => {
            const loanUuid = loanPayment.loanUuid;
            if (!loanRestoreMap[loanUuid]) {
                loanRestoreMap[loanUuid] = {
                    count: 0,
                    totalAmount: 0
                };
            }
            loanRestoreMap[loanUuid].count += 1;
            loanRestoreMap[loanUuid].totalAmount += parseFloat(loanPayment.amount) || 0;
        });

        // Restore paidOffInstalment and amountRepaid for each loan
        for (const [loanUuid, restoreData] of Object.entries(loanRestoreMap)) {
            const loan = await Loan.findByPk(loanUuid, { transaction });
            if (loan) {
                // Restore paidOffInstalment: add back the count of deleted payments
                loan.paidOffInstalment = (parseInt(loan.paidOffInstalment) || 0) + restoreData.count;
                // Restore amountRepaid: subtract the total amount of deleted payments
                loan.amountRepaid = Math.max(0, (parseFloat(loan.amountRepaid) || 0) - restoreData.totalAmount);
                await loan.save({ transaction });
            }
        }

        // ✅ 2. Restore one-time earnings: unmark usedInPayrunUuid
        // Use paymentDate from payrun (already defined above)
        
        // Find all SalaryDetailComponents that were marked as used in this payrun
        const oneTimeEarningsToRestore = await SalaryDetailComponent.findAll({
            where: {
                organizationUuid: organizationsUuid,
                usedInPayrunUuid: uuid,
                [Op.or]: [
                    {
                        type: { [Op.in]: ['Bonus', 'Commission', 'Gift Coupon'] },
                        payoutDate: {
                            [Op.between]: [payrunMonthStart, payrunMonthEnd]
                        }
                    },
                    {
                        type: 'Custom Allowance',
                        payoutDate: {
                            [Op.between]: [payrunMonthStart, payrunMonthEnd],
                            [Op.ne]: null
                        }
                    }
                ]
            },
            transaction
        });

        // Restore one-time earnings: set usedInPayrunUuid to null
        for (const component of oneTimeEarningsToRestore) {
            await component.update({
                usedInPayrunUuid: null
            }, { transaction });
        }

        // ✅ 3. Delete Variable Pay Custom Allowance components created for this payrun
        // Variable Pay components that were created specifically for this payrun should be deleted
        // (not just unmarked) to prevent them from showing up when creating a new payrun
        const variablePayToDelete = await SalaryDetailComponent.findAll({
            where: {
                organizationUuid: organizationsUuid,
                type: "Custom Allowance",
                usedInPayrunUuid: uuid,
                salaryComponentEarningUuid: { [Op.ne]: null },
                payoutDate: null // Variable Pay doesn't have payoutDate
            },
            include: [{
                model: SalaryComponentEarning,
                where: {
                    payType: "Variable Pay",
                    isActive: true
                },
                required: true
            }],
            transaction
        });

        // Delete Variable Pay components that were created for this payrun
        // This ensures they don't show up when creating a new payrun
        if (variablePayToDelete.length > 0) {
            const variablePayUuidsToDelete = variablePayToDelete.map(comp => comp.uuid);
            await SalaryDetailComponent.destroy({
                where: {
                    uuid: { [Op.in]: variablePayUuidsToDelete },
                    organizationUuid: organizationsUuid
                },
                transaction
            });
        }

        // 4. Delete ALL associated LoanPayments records AFTER restoring loan data
        await LoanPayment.destroy({
            where: { payrunUuid: uuid },
            transaction: transaction
        });

        // 2. Delete associated PayrunEmployeeSummary records
        await PayrunEmployeeSummary.destroy({
            where: { payrunUuid: uuid },
            transaction: transaction
        });

        // 3. Delete associated PayrunRecordPayment record
        await PayrunRecordPayment.destroy({
            where: { payrunUuid: uuid },
            transaction: transaction
        });

        // 4. Delete associated PayRunRestriction records
        await PayRunRestriction.destroy({
            where: { payrunUuid: uuid },
            transaction: transaction
        });

        // 5. Delete the main Payrun record
        await Payrun.destroy({
            where: {
                uuid: uuid,
                organizationUuid: organizationsUuid
            },
            transaction: transaction
        });

        await transaction.commit();

        return "Success Delete Payrun";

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