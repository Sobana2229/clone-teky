import { useMemo } from 'react';
import {
    calculateBasicSalary,
    calculateHRA,
    calculateDearnessAllowance,
    calculateConveyanceAllowance,
    calculateChildrenEducationAllowance,
    calculateHostelExpenditureAllowance,
    calculateTransportAllowance,
    calculateHelperAllowance,
    calculateTravellingAllowance,
    calculateUniformAllowance,
    calculateDailyAllowance,
    calculateCityCompensatoryAllowance,
    calculateOvertimeAllowance,
    calculateTelephoneAllowance,
    calculateFixedMedicalAllowance,
    calculateCustomAllowances,
    calculateReimbursements,
    calculateStatutoryComponents,
    calculateOneTimeEarnings
} from './salaryCalculations';

export const useSalaryCalculations = ({
    formData,
    selectedBasicComponent,
    selectedHouseRentAllowanceComponent,
    selectedDearnessAllowanceComponent,
    selectedConveyanceAllowanceComponent,
    selectedChildrenEducationAllowanceComponent,
    selectedHostelExpenditureAllowanceComponent,
    selectedTransportAllowanceComponent,
    selectedHelperAllowanceComponent,
    selectedTravellingAllowanceComponent,
    selectedUniformAllowanceComponent,
    selectedDailyAllowanceComponent,
    selectedCityCompensatoryAllowanceComponent,
    selectedOvertimeAllowanceComponent,
    selectedTelephoneAllowanceComponent,
    selectedFixedMedicalAllowanceComponent,
    customAllowances,
    bonuses,
    reimbursements,
    statutoryComponentSpk,
    salaryComponent
}) => {
    return useMemo(() => {
        const ctc = parseFloat(formData.annualCTC) || 0;
        
        // Calculate bonus amount
        const totalBonusAmount = calculateOneTimeEarnings(salaryComponent, bonuses);
        const fixedCTC = ctc - totalBonusAmount;
        
        // Calculate basic salary
        const basic = calculateBasicSalary(selectedBasicComponent, formData, fixedCTC);
        
        // Calculate HRA
        const hra = calculateHRA(selectedHouseRentAllowanceComponent, formData, fixedCTC, basic.annual);
        
        // Calculate Dearness Allowance
        const dearnessAllowance = calculateDearnessAllowance(selectedDearnessAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Conveyance Allowance
        const conveyanceAllowance = calculateConveyanceAllowance(selectedConveyanceAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Children Education Allowance
        const childrenEducationAllowance = calculateChildrenEducationAllowance(selectedChildrenEducationAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Hostel Expenditure Allowance
        const hostelExpenditureAllowance = calculateHostelExpenditureAllowance(selectedHostelExpenditureAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Hostel Expenditure Allowance
        const transportAllowance = calculateTransportAllowance(selectedTransportAllowanceComponent, formData, fixedCTC, basic.annual);
        
        // Calculate Helper Allowance
        const helperAllowance = calculateHelperAllowance(selectedHelperAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Travelling Allowance
        const travellingAllowance = calculateTravellingAllowance(selectedTravellingAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Uniform Allowance
        const uniformAllowance = calculateUniformAllowance(selectedUniformAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Daily Allowance
        const dailyAllowance = calculateDailyAllowance(selectedDailyAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate City Compensatory Allowance
        const cityCompensatoryAllowance = calculateCityCompensatoryAllowance(selectedCityCompensatoryAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Overtime Allowance
        const overtimeAllowance = calculateOvertimeAllowance(selectedOvertimeAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Telephone Allowance
        const telephoneAllowance = calculateTelephoneAllowance(selectedTelephoneAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Fixed Medical Allowance
        const fixedMedicalAllowance = calculateFixedMedicalAllowance(selectedFixedMedicalAllowanceComponent, formData, fixedCTC, basic.annual);
        
        // Calculate custom allowances
        const customAllowancesTotal = calculateCustomAllowances(
            salaryComponent, 
            customAllowances, 
            basic.annual, 
            fixedCTC
        );
        
        // Calculate reimbursements
        const totalReimbursementsAnnual = calculateReimbursements(salaryComponent, reimbursements);
        
        // Calculate statutory components
        const { totalEmployerBenefitsAnnual, totalEmployeeDeductionsAnnual } = calculateStatutoryComponents(
            statutoryComponentSpk, 
            basic.monthly
        );
        
        // Calculate fixed allowance
        const fixedAllowanceAnnual = Math.max(0, 
            fixedCTC - basic.annual - hra.annual - dearnessAllowance.annual - conveyanceAllowance.annual - childrenEducationAllowance.annual - hostelExpenditureAllowance.annual - transportAllowance.annual - helperAllowance.annual - travellingAllowance.annual - uniformAllowance.annual - dailyAllowance.annual - cityCompensatoryAllowance.annual - overtimeAllowance.annual - telephoneAllowance.annual - fixedMedicalAllowance.annual - customAllowancesTotal - totalReimbursementsAnnual
        );
        const fixedAllowanceMonthly = fixedAllowanceAnnual / 12;
        
        // Calculate gross and net salary
        const grossSalaryAnnual = basic.annual + hra.annual + dearnessAllowance.annual + conveyanceAllowance.annual + childrenEducationAllowance.annual + hostelExpenditureAllowance.annual + transportAllowance.annual + helperAllowance.annual + travellingAllowance.annual + uniformAllowance.annual + dailyAllowance.annual + cityCompensatoryAllowance.annual + overtimeAllowance.annual + telephoneAllowance.annual + fixedMedicalAllowance.annual + customAllowancesTotal + totalReimbursementsAnnual + fixedAllowanceAnnual;
        const grossSalaryMonthly = grossSalaryAnnual / 12;
        const netSalaryAnnual = grossSalaryAnnual - totalEmployeeDeductionsAnnual;
        const netSalaryMonthly = netSalaryAnnual / 12;
        
        // Calculate final amounts
        const ctcCalculated = grossSalaryAnnual + totalBonusAmount;
        const totalCostToCompanyAnnual = ctcCalculated + totalEmployerBenefitsAnnual;
        const totalCostToCompanyMonthly = totalCostToCompanyAnnual / 12;
        
        return {
            basic: { 
                monthly: Math.round(basic.monthly), 
                annual: Math.round(basic.annual) 
            },
            hra: { 
                monthly: Math.round(hra.monthly), 
                annual: Math.round(hra.annual) 
            },
            dearnessAllowance: { 
                monthly: Math.round(dearnessAllowance.monthly), 
                annual: Math.round(dearnessAllowance.annual) 
            },
            conveyanceAllowance: { 
                monthly: Math.round(conveyanceAllowance.monthly), 
                annual: Math.round(conveyanceAllowance.annual) 
            },
            childrenEducationAllowance: { 
                monthly: Math.round(childrenEducationAllowance.monthly), 
                annual: Math.round(childrenEducationAllowance.annual) 
            },
            hostelExpenditureAllowance: { 
                monthly: Math.round(hostelExpenditureAllowance.monthly), 
                annual: Math.round(hostelExpenditureAllowance.annual) 
            },
            transportAllowance: { 
                monthly: Math.round(transportAllowance.monthly), 
                annual: Math.round(transportAllowance.annual) 
            },
            helperAllowance: { 
                monthly: Math.round(helperAllowance.monthly), 
                annual: Math.round(helperAllowance.annual) 
            },
            travellingAllowance: { 
                monthly: Math.round(travellingAllowance.monthly), 
                annual: Math.round(travellingAllowance.annual) 
            },
            uniformAllowance: { 
                monthly: Math.round(uniformAllowance.monthly), 
                annual: Math.round(uniformAllowance.annual) 
            },
            dailyAllowance: { 
                monthly: Math.round(dailyAllowance.monthly), 
                annual: Math.round(dailyAllowance.annual) 
            },
            cityCompensatoryAllowance: { 
                monthly: Math.round(cityCompensatoryAllowance.monthly), 
                annual: Math.round(cityCompensatoryAllowance.annual) 
            },
            overtimeAllowance: { 
                monthly: Math.round(overtimeAllowance.monthly), 
                annual: Math.round(overtimeAllowance.annual) 
            },
            telephoneAllowance: { 
                monthly: Math.round(telephoneAllowance.monthly), 
                annual: Math.round(telephoneAllowance.annual) 
            },
            fixedMedicalAllowance: { 
                monthly: Math.round(fixedMedicalAllowance.monthly), 
                annual: Math.round(fixedMedicalAllowance.annual) 
            },
            fixedAllowance: { 
                monthly: Math.round(fixedAllowanceMonthly), 
                annual: Math.round(fixedAllowanceAnnual) 
            },
            gross: { 
                monthly: Math.round(grossSalaryMonthly), 
                annual: Math.round(grossSalaryAnnual) 
            },
            net: { 
                monthly: Math.round(netSalaryMonthly), 
                annual: Math.round(netSalaryAnnual) 
            },
            total: { 
                monthly: Math.round(ctcCalculated / 12), 
                annual: Math.round(ctcCalculated) 
            },
            totalCostToCompany: {
                monthly: Math.round(totalCostToCompanyMonthly),
                annual: Math.round(totalCostToCompanyAnnual)
            },
            totalBonusAmount,
            totalEmployerBenefitsAnnual,
            totalEmployeeDeductionsAnnual,
            fixedCTC,
            ctcCalculated
        };
    }, [
        formData,
        selectedBasicComponent,
        selectedHouseRentAllowanceComponent,
        selectedDearnessAllowanceComponent,
        selectedConveyanceAllowanceComponent,
        selectedChildrenEducationAllowanceComponent,
        selectedHostelExpenditureAllowanceComponent,
        selectedHelperAllowanceComponent,
        selectedTravellingAllowanceComponent,
        selectedUniformAllowanceComponent,
        selectedDailyAllowanceComponent,
        selectedCityCompensatoryAllowanceComponent,
        selectedOvertimeAllowanceComponent,
        selectedTelephoneAllowanceComponent,
        selectedFixedMedicalAllowanceComponent,
        customAllowances,
        bonuses,
        reimbursements,
        statutoryComponentSpk,
        salaryComponent
    ]);
};