const { getEmployerContributionRate } = require('./globalHalper');
const monthlyAttributesSalaryComponent = [
    'basicMonthly',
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
    'shiftAllowanceMonthly',
    'fixedAllowanceMonthly',
]

class PayrollHelper {
  static formatEmployeeName(employee) {
    return `${employee.firstName} ${employee.middleName || ""} ${employee.lastName || ""}`.trim();
  }

  static calculateBenefitDetails(dataSpk, grossMonthlyWithoutReimbursements) {
    const benefitItems = [];
    
    // ✅ Validasi input
    if (!dataSpk?.isEnable) {
      return benefitItems;
    }

    if (!grossMonthlyWithoutReimbursements || grossMonthlyWithoutReimbursements <= 0) {
      return benefitItems;
    }

    // ✅ Helper function untuk rounding
    const roundToTwo = (num) => Math.round(num * 100) / 100;
    
    const pfWagesMonthly = roundToTwo(grossMonthlyWithoutReimbursements);

    // ✅ EMPLOYEE CONTRIBUTION
    if (dataSpk.tapNumber && dataSpk.scpNumber) {
      
      const employeeRate = 8.5;
      const employeeContributionMonthly = roundToTwo(pfWagesMonthly * (employeeRate / 100));
      const employeeContributionAnnual = roundToTwo(employeeContributionMonthly * 12);
      
      
      benefitItems.push({
        uuid: 'spk-employee',
        name: 'SPK - Employee Contribution',
        calculationType: `${employeeRate}% of Gross Wages`,
        monthly: employeeContributionMonthly,
        annual: employeeContributionAnnual,
        description: 'Employee\'s contribution to Employee Provident Fund',
        type: 'employee_cost'
      });

      // ✅ EMPLOYER CONTRIBUTION
      
      const employerConfig = getEmployerContributionRate(pfWagesMonthly);
      let employerContributionMonthly = 0;
      let calculationType = '';
      
      if (employerConfig.fixedAmount > 0 && employerConfig.rate === 0) {
        employerContributionMonthly = roundToTwo(employerConfig.fixedAmount);
        calculationType = `Fixed $${employerConfig.fixedAmount}`;
      } else {
        employerContributionMonthly = roundToTwo(pfWagesMonthly * (employerConfig.rate / 100));
        
        if (employerConfig.minAmount && employerContributionMonthly < employerConfig.minAmount) {
          employerContributionMonthly = roundToTwo(employerConfig.minAmount);
          calculationType = `${employerConfig.rate}% of Gross Wages (min $${employerConfig.minAmount})`;
        } else {
          calculationType = `${employerConfig.rate}% of Gross Wages`;
        }
      }
      
      const employerContributionAnnual = roundToTwo(employerContributionMonthly * 12);
      
      benefitItems.push({
        uuid: 'spk-employer',
        name: 'SPK - Employer Contribution',
        calculationType: calculationType,
        monthly: employerContributionMonthly,
        annual: employerContributionAnnual,
        description: 'Employer\'s contribution to Employee Provident Fund',
        type: 'employer_cost'
      });
    } else {
    }

    // ✅ ADMIN CHARGES
    if (dataSpk.isAdminCharges && dataSpk.adminFee) {
      
      const adminFee = roundToTwo(parseFloat(dataSpk.adminFee) || 0);
      let adminMonthly = 0;
      
      if (dataSpk.deductionCycle === 'Monthly') {
        adminMonthly = adminFee;
      } else if (dataSpk.deductionCycle === 'Annually') {
        adminMonthly = roundToTwo(adminFee / 12);
      }
      
      const adminAnnual = roundToTwo(adminMonthly * 12);
      benefitItems.push({
        uuid: 'spk-admin',
        name: 'SPK Admin Charges',
        calculationType: `${dataSpk.deductionCycle} - $${adminFee}`,
        monthly: adminMonthly,
        annual: adminAnnual,
        description: 'Administrative charges for SPK management',
        type: 'employer_cost'
      });
    }
    return benefitItems;
  }

  static calculatePayrollSummary(salaryData, benefitDetails, reimbursements = 0) {
    const annualSalary = Number(salaryData.annualCTC) || Number(salaryData.totalAnnual);
    const grossMonthly = Math.round(annualSalary / 12);
    
    let employeeDeductionsMonthly = 0;
    let employerBenefitsMonthly = 0;
    if (benefitDetails.length > 0) {
      const employeeDeductions = benefitDetails.filter(item => item.type === 'employee_cost');
      const employerCosts = benefitDetails.filter(item => item.type === 'employer_cost');
      employeeDeductionsMonthly = employeeDeductions.reduce((sum, item) => sum + item.monthly, 0);
      employerBenefitsMonthly = employeeDeductions.reduce((sum, item) => sum + item.monthly, 0) + 
                              employerCosts.reduce((sum, item) => sum + item.monthly, 0);
    }

    const netMonthly = grossMonthly - employeeDeductionsMonthly + reimbursements;
    return {
      grossMonthly,
      employeeDeductionsMonthly,
      employerBenefitsMonthly,
      reimbursements,
      netMonthly
    };
  }

  static calculateReimbursements(salaryDetailComponents) {
    let reimbursementsMonthly = 0;
    if (salaryDetailComponents && salaryDetailComponents.length > 0) {
      salaryDetailComponents.forEach(component => {
        const amount = parseFloat(component.amount) || 0;
        reimbursementsMonthly += amount;
      });
    }
    return reimbursementsMonthly;
  }

  static formatPayrollCalculation(employee, payrollSummary, paidDays = 30) {
    return {
      employeeUuid: employee.employeeUuid || employee.uuid,
      employeeName: this.formatEmployeeName(employee.Employee || employee),
      paidDays: paidDays,
      grossPay: payrollSummary.grossMonthly,
      deductions: payrollSummary.employeeDeductionsMonthly,
      taxes: 0,
      benefits: payrollSummary.employerBenefitsMonthly,
      reimbursements: payrollSummary.reimbursements,
      netPay: payrollSummary.netMonthly
    };
  }

  static formatBenefitDetails(dataSpk, benefitDetails) {
    return {
      admin: dataSpk?.adminFee,
      totalEmployeeMonthly: benefitDetails.filter(item => item.type === 'employee_cost').reduce((sum, item) => sum + item.monthly, 0),
      totalEmployerMonthly: benefitDetails.filter(item => item.type === 'employee_cost').reduce((sum, item) => sum + item.monthly, 0),
    };
  }

  static createPayrunSummaryPayload(organizationUuid, employeeUuid, data, earnings, benefitDetails, payrunUuid = null) {
    const earningsObject = {};
    earnings.forEach(earning => {
      if (earning.type && earning.amount) {
        earningsObject[earning.type] = parseFloat(earning.amount) || 0;
      }
    });

    // ✅ CRITICAL FIX: Ambil dari benefitDetails PARAMETER (bukan data.benefitDetails)
    const admin = 
      parseFloat(benefitDetails?.admin) || 
      parseFloat(benefitDetails?.admin?.monthly) || 
      0;

    const totalEmployeeMonthly = 
      parseFloat(benefitDetails?.totalEmployeeMonthly) || 
      parseFloat(benefitDetails?.employee?.monthly) || 
      0;

    const totalEmployerMonthly = 
      parseFloat(benefitDetails?.totalEmployerMonthly) || 
      parseFloat(benefitDetails?.employer?.monthly) || 
      0;

    return {
      organizationUuid,
      payrunUuid: payrunUuid,
      employeeUuid: employeeUuid,
      paidDay: data.payrollCalculation?.paidDays || 30,
      ...monthlyAttributesSalaryComponent.reduce((acc, field) => {
        acc[field] = parseFloat(data[field]) || 0;
        return acc;
      }, {}),
      netPayMonthly: parseFloat(data.payrollCalculation?.netPay) || 0,
      totalEmployeeMonthly: totalEmployeeMonthly,
      totalEmployerMonthly: totalEmployerMonthly,
      admin: admin,
      bonus: earningsObject.bonus || 0,
      commission: earningsObject.commission || 0,
      leaveEncashment: earningsObject.leaveEncashment || 0,
      grossPay: parseFloat(data.payrollCalculation?.grossPay) || 0,
      deductions: parseFloat(data.payrollCalculation?.deductions) || 0,
    };
  }
}

module.exports = { PayrollHelper, monthlyAttributesSalaryComponent };
