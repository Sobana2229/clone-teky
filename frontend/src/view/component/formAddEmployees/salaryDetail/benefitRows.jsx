import React, { useEffect } from 'react';

const BenefitRows = ({ 
  statutoryComponentSpk, 
  benefits, 
  setBenefits,
  basicAmount,
  dataEmployeePersonalDetail
}) => {
  const calculateEPFBenefits = (basicMonthly) => {
    if (!statutoryComponentSpk || !basicMonthly) {
      return [];
    }
    const component = statutoryComponentSpk;
    const benefitItems = [];
    if (!dataEmployeePersonalDetail?.employeeData?.isStatutoryComponents) {
      return benefitItems;
    }

    const pfWagesMonthly = Math.round(basicMonthly / 12);
    const getEmployerContributionRate = (monthlySalary) => {
      if (monthlySalary <= 500) {
        return { rate: 0, fixedAmount: 57.50 };
      } else if (monthlySalary >= 500.01 && monthlySalary <= 1500) {
        return { rate: 10.5, fixedAmount: 0, minAmount: 57.50 };
      } else if (monthlySalary >= 1500.01 && monthlySalary <= 2800) {
        return { rate: 9.5, fixedAmount: 0 };
      } else {
        return { rate: 8.5, fixedAmount: 0 };
      }
    };
    
    if (component.tapNumber && component.scpNumber) {
      const employeeRate = 8.5;
      const employerConfig = getEmployerContributionRate(pfWagesMonthly);
      const employeeMonthly = Math.round(pfWagesMonthly * (employeeRate / 100));
      const employeeAnnual = employeeMonthly * 12;
      
      benefitItems.push({
        uuid: 'spk-employee',
        name: 'SPK - Employee Contribution',
        calculationType: `${employeeRate}% of Wages`,
        monthly: employeeMonthly,
        annual: employeeAnnual,
        description: 'Employee\'s contribution to Employee Provident Fund',
        type: 'employee_cost'
      });
      
      let employerMonthly = 0;
      let calculationType = '';
      if (employerConfig.fixedAmount > 0 && employerConfig.rate === 0) {
        employerMonthly = employerConfig.fixedAmount;
        calculationType = `Fixed $${employerConfig.fixedAmount}`;
      } else {
        employerMonthly = Math.round(pfWagesMonthly * (employerConfig.rate / 100));
        if (employerConfig.minAmount && employerMonthly < employerConfig.minAmount) {
          employerMonthly = employerConfig.minAmount;
          calculationType = `${employerConfig.rate}% of Wages (min $${employerConfig.minAmount})`;
        } else {
          calculationType = `${employerConfig.rate}% of Wages`;
        }
      }
      
      const employerAnnual = employerMonthly * 12;
      benefitItems.push({
        uuid: 'spk-employer',
        name: 'SPK - Employer Contribution',
        calculationType: calculationType,
        monthly: employerMonthly,
        annual: employerAnnual,
        description: 'Employer\'s contribution to Employee Provident Fund',
        type: 'employer_cost'
      });
    }
    
    if (component.isAdminCharges && component.adminFee) {
      const adminFee = parseFloat(component.adminFee) || 0;
      let adminMonthly = 0;
      
      if (component.deductionCycle === 'Monthly') {
        adminMonthly = adminFee;
      } else if (component.deductionCycle === 'Annually') {
        adminMonthly = Math.round(adminFee / 12);
      }
      
      benefitItems.push({
        uuid: 'spk-admin',
        name: 'SPK Admin Charges',
        calculationType: `${component.deductionCycle} - $${adminFee}`,
        monthly: adminMonthly,
        annual: adminMonthly * 12,
        description: 'Administrative charges for SPK management',
        type: 'employer_cost'
      });
    }
    
    return benefitItems;
  };  

  const benefitItems = calculateEPFBenefits(basicAmount);

  useEffect(() => {
    const employerCosts = benefitItems.filter(item => item.type === 'employer_cost');
    const employeeDeductions = benefitItems.filter(item => item.type === 'employee_cost');
    const totalEmployerCosts = employerCosts.reduce((sum, item) => sum + item.annual, 0);
    const totalEmployeeDeductions = employeeDeductions.reduce((sum, item) => sum + item.annual, 0);
    const benefitBreakdown = {};
    
    benefitItems.forEach(item => {
      benefitBreakdown[item.uuid] = {
        monthly: item.monthly,
        annual: item.annual,
        type: item.type
      };
    });
    
    setBenefits({
      ...benefitBreakdown,
      totalEmployerCostsAnnual: totalEmployerCosts,
      totalEmployerCostsMonthly: Math.round(totalEmployerCosts / 12),
      totalEmployeeDeductionsAnnual: totalEmployeeDeductions,
      totalEmployeeDeductionsMonthly: Math.round(totalEmployeeDeductions / 12),
      totalAnnual: totalEmployerCosts,
      totalMonthly: Math.round(totalEmployerCosts / 12)
    });
  }, [basicAmount, statutoryComponentSpk, setBenefits]);

  const employerCosts = benefitItems.filter(item => item.type === 'employer_cost');
  const employeeDeductions = benefitItems.filter(item => item.type === 'employee_cost');
  
  return (
    <>
      {/* Benefits Header */}
      <tr className="">
        <td className="py-5 text-xl font-medium text-blue-td-500 flex items-center justify-start space-x-2 px-6">Benefits</td>
        <td></td>
        <td></td>
        <td></td>
      </tr>
      
      {(!benefitItems || benefitItems.length === 0) ? (
        <tr className="">
          <td className="px-6 py-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              No statutory benefits configured
            </span>
          </td>
          <td className="px-6 py-2"></td>
          <td className="px-6 py-2 text-center">$0</td>
          <td className="px-6 py-2 text-center">$0</td>
        </tr>
      ) : (
        <>
          {/* Employee Deductions */}
          {employeeDeductions.map((item) => (
            <tr key={item.uuid} className="">
              <td className="px-6 py-2">
                <div className="flex flex-col">
                  <span className="text-lg font-normal text-black">{item.name}</span>
                  {item.description && (
                    <p className="text-sm text-gray-td-500 mt-1 border-l-2 border-l-gray-td-300 ps-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </td>
              <td className="px-6 py-2">
                <span className="text-lg text-black underline">{item.calculationType}</span>
              </td>
              <td className="px-6 py-2 text-center">
                <div className="text-right text-xl text-black font-medium pe-4">
                  {item.monthly}
                </div>
              </td>
              <td className="px-6 py-2 text-center">
                <div className="text-right text-xl text-black font-medium pe-4">
                  {item.annual}
                </div>
              </td>
            </tr>
          ))}
          
          {/* Employer Costs */}
          {employerCosts.map((item) => (
            <tr key={item.uuid} className="">
              <td className="px-6 py-2">
                <div className="flex flex-col">
                  <span className="text-lg font-normal text-black">{item.name}</span>
                  {item.description && (
                    <p className="text-sm text-gray-td-500 mt-1 border-l-2 border-l-gray-td-300 ps-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </td>
              <td className="px-6 py-2">
                <span className="text-lg text-black underline">{item.calculationType}</span>
              </td>
              <td className="px-6 py-2 text-center">
                <div className="text-right text-xl text-black font-medium pe-4">
                  {item.monthly}
                </div>
              </td>
              <td className="px-6 py-2 text-center">
                <div className="text-right text-xl text-black font-medium pe-4">
                  {item.annual}
                </div>
              </td>
            </tr>
          ))}
        </>
      )}
    </>
  );
};

export default BenefitRows;