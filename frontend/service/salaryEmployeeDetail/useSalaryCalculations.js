import { useMemo } from 'react';
import {
    calculateBasicSalary,
    calculateHRA,
    calculateDearnessAllowance,
    calculateConveyanceAllowance,
    calculateChildrenEducationAllowance,
    calculateHostelExpenditureAllowance,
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
            fixedCTC - basic.annual - hra.annual - dearnessAllowance.annual - conveyanceAllowance.annual - childrenEducationAllowance.annual - hostelExpenditureAllowance.annual - customAllowancesTotal - totalReimbursementsAnnual
        );
        const fixedAllowanceMonthly = fixedAllowanceAnnual / 12;
        
        // Calculate gross and net salary
        const grossSalaryAnnual = basic.annual + hra.annual + dearnessAllowance.annual + conveyanceAllowance.annual + childrenEducationAllowance.annual + hostelExpenditureAllowance.annual + customAllowancesTotal + totalReimbursementsAnnual + fixedAllowanceAnnual;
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
        formData.annualCTC,
        formData.basicPercentage,
        formData.basicAmount,
        formData.hraPercentage,
        formData.hraAmount,
        formData.dearnessAllowancePercentage,
        formData.dearnessAllowanceAmount,
        formData.conveyanceAllowancePercentage, 
        formData.conveyanceAllowanceAmount,
        formData.childrenEducationAllowancePercentage,
        formData.childrenEducationAllowanceAmount,
        formData.hostelExpenditureAllowancePercentage,
        formData.hostelExpenditureAllowanceAmount,
        selectedBasicComponent,
        selectedHouseRentAllowanceComponent,
        selectedDearnessAllowanceComponent,
        selectedConveyanceAllowanceComponent,
        selectedChildrenEducationAllowanceComponent,
        selectedHostelExpenditureAllowanceComponent,
        customAllowances,
        bonuses,
        reimbursements,
        statutoryComponentSpk,
        salaryComponent
    ]);
};