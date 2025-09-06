import { useMemo } from 'react';
import {
    calculateBonusAmount,
    calculateBasicSalary,
    calculateHRA,
    calculateCustomAllowances,
    calculateReimbursements,
    calculateStatutoryComponents
} from './salaryCalculations';

export const useSalaryCalculations = ({
    formData,
    selectedBasicComponent,
    selectHouseRentAllowanceComponent,
    customAllowances,
    bonuses,
    reimbursements,
    statutoryComponentSpk,
    salaryComponent
}) => {
    return useMemo(() => {
        const ctc = parseFloat(formData.annualCTC) || 0;
        
        // Calculate bonus amount
        const totalBonusAmount = calculateBonusAmount(salaryComponent, bonuses);
        const fixedCTC = ctc - totalBonusAmount;
        
        // Calculate basic salary
        const basic = calculateBasicSalary(selectedBasicComponent, formData, fixedCTC);
        
        // Calculate HRA
        const hra = calculateHRA(selectHouseRentAllowanceComponent, formData, fixedCTC, basic.annual);
        
        // Calculate conveyance
        const conveyance = parseFloat(formData.conveyanceAmount) || 0;
        const conveyanceAnnual = conveyance * 12;
        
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
            fixedCTC - basic.annual - hra.annual - conveyanceAnnual - customAllowancesTotal - totalReimbursementsAnnual
        );
        const fixedAllowanceMonthly = fixedAllowanceAnnual / 12;
        
        // Calculate gross and net salary
        const grossSalaryAnnual = basic.annual + hra.annual + conveyanceAnnual + customAllowancesTotal + totalReimbursementsAnnual + fixedAllowanceAnnual;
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
            conveyance: { 
                monthly: conveyance, 
                annual: conveyanceAnnual 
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
        formData.conveyanceAmount,
        selectedBasicComponent,
        selectHouseRentAllowanceComponent,
        customAllowances,
        bonuses,
        reimbursements,
        statutoryComponentSpk,
        salaryComponent
    ]);
};