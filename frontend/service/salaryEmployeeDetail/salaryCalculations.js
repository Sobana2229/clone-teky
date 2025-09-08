export const calculateOneTimeEarnings = (salaryComponent, bonuses) => {
    let totalOneTimeEarnings = 0;
    const bonusComponents = getComponentsByKeySalaryDetail(salaryComponent, "bonus");
    totalOneTimeEarnings += bonusComponents.reduce((total, component) => {
        const bonusData = bonuses[component.uuid];
        const amount = parseFloat(bonusData?.amount || 0);
        return total + amount;
    }, 0);

    const commissionComponents = getComponentsByKeySalaryDetail(salaryComponent, "commission");
    totalOneTimeEarnings += commissionComponents.reduce((total, component) => {
        const commissionData = bonuses[component.uuid];
        const amount = parseFloat(commissionData?.amount || 0);
        return total + amount;
    }, 0);
    
    return totalOneTimeEarnings;
};

export const calculateBasicSalary = (selectedBasicComponent, formData, fixedCTC) => {
    let basicAnnual = 0;
    if (selectedBasicComponent) {
        if (selectedBasicComponent?.calculationType === 'Percentage of CTC') {
            const basicPct = parseFloat(formData.basicPercentage) || 0;
            basicAnnual = (fixedCTC * basicPct) / 100;
        } else if (selectedBasicComponent?.calculationType === 'Flat Amount') {
            const basicAmount = parseFloat(formData.basicAmount) || 0;
            basicAnnual = basicAmount * 12;
        }
    } else {        
        const basicPct = parseFloat(formData.basicPercentage) || 0;
        basicAnnual = (fixedCTC * basicPct) / 100;
    }

    return {
        annual: basicAnnual,
        monthly: basicAnnual / 12
    };
};

export const calculateHRA = (selectHouseRentAllowanceComponent, formData, fixedCTC, basicAnnual) => {
    let hraAnnual = 0;
    if (selectHouseRentAllowanceComponent) {
        if (selectHouseRentAllowanceComponent.calculationType === 'Percentage of CTC') {
            const hraPct = parseFloat(formData.hraPercentage) || 0;
            hraAnnual = (fixedCTC * hraPct) / 100;
        } else if (selectHouseRentAllowanceComponent.calculationType === 'Percentage of Basic') {
            const hraPct = parseFloat(formData.hraPercentage) || 0;
            hraAnnual = (basicAnnual * hraPct) / 100;
        } else if (selectHouseRentAllowanceComponent.calculationType === 'Flat Amount') {
            const hraAmount = parseFloat(formData.hraAmount) || 0;
            hraAnnual = hraAmount * 12;
        }
    } else {
        const hraPct = parseFloat(formData.hraPercentage) || 0;
        hraAnnual = (basicAnnual * hraPct) / 100;
    }
    
    return {
        annual: hraAnnual,
        monthly: hraAnnual / 12
    };
};

export const calculateDearnessAllowance = (selectDearnessAllowance, formData, fixedCTC, basicAnnual) => {
    let dearnessAnnual = 0;
    if (selectDearnessAllowance) {
        if (selectDearnessAllowance.calculationType === 'Percentage of CTC') {
            const dearnessPct = parseFloat(formData.dearnessAllowancePercentage) || 0;
            dearnessAnnual = (fixedCTC * dearnessPct) / 100;
        } else if (selectDearnessAllowance.calculationType === 'Percentage of Basic') {
            const dearnessPct = parseFloat(formData.dearnessAllowancePercentage) || 0;
            dearnessAnnual = (basicAnnual * dearnessPct) / 100;
        } else if (selectDearnessAllowance.calculationType === 'Flat Amount') {
            const dearnessAmount = parseFloat(formData.dearnessAllowanceAmount) || 0;
            dearnessAnnual = dearnessAmount * 12;
        }
    } else {
        const dearnessPct = parseFloat(formData.dearnessAllowancePercentage) || 0;
        dearnessAnnual = (basicAnnual * dearnessPct) / 100;
    }
    
    return {
        annual: dearnessAnnual,
        monthly: dearnessAnnual / 12
    };
};

export const calculateConveyanceAllowance = (selectConveyanceAllowance, formData, fixedCTC, basicAnnual) => {
    let conveyanceAllowanceAnnual = 0;
    if (selectConveyanceAllowance) {
        if (selectConveyanceAllowance.calculationType === 'Percentage of CTC') {
            const conveyanceAllowancePct = parseFloat(formData.conveyanceAllowancePercentage) || 0;
            conveyanceAllowanceAnnual = (fixedCTC * conveyanceAllowancePct) / 100;
        } else if (selectConveyanceAllowance.calculationType === 'Percentage of Basic') {
            const conveyanceAllowancePct = parseFloat(formData.conveyanceAllowancePercentage) || 0;
            conveyanceAllowanceAnnual = (basicAnnual * conveyanceAllowancePct) / 100;
        } else if (selectConveyanceAllowance.calculationType === 'Flat Amount') {
            const conveyanceAllowanceAmount = parseFloat(formData.conveyanceAllowanceAmount) || 0;
            conveyanceAllowanceAnnual = conveyanceAllowanceAmount * 12;
        }
    } else {
        const conveyanceAllowancePct = parseFloat(formData.conveyanceAllowancePercentage) || 0;
        conveyanceAllowanceAnnual = (basicAnnual * conveyanceAllowancePct) / 100;
    }
    
    return {
        annual: conveyanceAllowanceAnnual,
        monthly: conveyanceAllowanceAnnual / 12
    };
};

export const calculateChildrenEducationAllowance = (selectChildrenEducationAllowance, formData, fixedCTC, basicAnnual) => {
    let childrenEducationAllowanceAnnual = 0;
    if (selectChildrenEducationAllowance) {
        if (selectChildrenEducationAllowance.calculationType === 'Percentage of CTC') {
            const childrenEducationAllowancePct = parseFloat(formData.childrenEducationAllowancePercentage) || 0;
            childrenEducationAllowanceAnnual = (fixedCTC * childrenEducationAllowancePct) / 100;
        } else if (selectChildrenEducationAllowance.calculationType === 'Percentage of Basic') {
            const childrenEducationAllowancePct = parseFloat(formData.childrenEducationAllowancePercentage) || 0;
            childrenEducationAllowanceAnnual = (basicAnnual * childrenEducationAllowancePct) / 100;
        } else if (selectChildrenEducationAllowance.calculationType === 'Flat Amount') {
            const childrenEducationAllowanceAmount = parseFloat(formData.childrenEducationAllowanceAmount) || 0;
            childrenEducationAllowanceAnnual = childrenEducationAllowanceAmount * 12;
        }
    } else {
        const childrenEducationAllowancePct = parseFloat(formData.childrenEducationAllowancePercentage) || 0;
        childrenEducationAllowanceAnnual = (basicAnnual * childrenEducationAllowancePct) / 100;
    }
    
    return {
        annual: childrenEducationAllowanceAnnual,
        monthly: childrenEducationAllowanceAnnual / 12
    };
};

export const calculateHostelExpenditureAllowance = (selectHostelExpenditureAllowance, formData, fixedCTC, basicAnnual) => {
    let hostelExpenditureAllowanceAnnual = 0;
    if (selectHostelExpenditureAllowance) {
        if (selectHostelExpenditureAllowance.calculationType === 'Percentage of CTC') {
            const hostelExpenditureAllowancePct = parseFloat(formData.hostelExpenditureAllowancePercentage) || 0;
            hostelExpenditureAllowanceAnnual = (fixedCTC * hostelExpenditureAllowancePct) / 100;
        } else if (selectHostelExpenditureAllowance.calculationType === 'Percentage of Basic') {
            const hostelExpenditureAllowancePct = parseFloat(formData.hostelExpenditureAllowancePercentage) || 0;
            hostelExpenditureAllowanceAnnual = (basicAnnual * hostelExpenditureAllowancePct) / 100;
        } else if (selectHostelExpenditureAllowance.calculationType === 'Flat Amount') {
            const hostelExpenditureAllowanceAmount = parseFloat(formData.hostelExpenditureAllowanceAmount) || 0;
            hostelExpenditureAllowanceAnnual = hostelExpenditureAllowanceAmount * 12;
        }
    } else {
        const hostelExpenditureAllowancePct = parseFloat(formData.hostelExpenditureAllowancePercentage) || 0;
        hostelExpenditureAllowanceAnnual = (basicAnnual * hostelExpenditureAllowancePct) / 100;
    }
    
    return {
        annual: hostelExpenditureAllowanceAnnual,
        monthly: hostelExpenditureAllowanceAnnual / 12
    };
};

export const calculateCustomAllowances = (salaryComponent, customAllowances, basicAnnual, fixedCTC) => {
    const customAllowanceComponents = getComponentsByKeySalaryDetail(salaryComponent, "customAllowance");
    return customAllowanceComponents.reduce((total, component) => {
        const inputValue = customAllowances[component.uuid] || component.amount || 0;
        const value = parseFloat(inputValue) || 0;
        if (component.calculationType === 'Flat Amount') {
            return total + (value * 12);
        } else if (component.calculationType === 'Percentage of Basic') {
            return total + ((basicAnnual * value) / 100);
        } else if (component.calculationType === 'Percentage of CTC') {
            return total + ((fixedCTC * value) / 100);
        }
        return total;
    }, 0);
};

export const calculateReimbursements = (salaryComponent, reimbursements) => {
    const reimbursementFromEarning = getComponentsByKeySalaryDetail(salaryComponent, "reimbursement");
    let activeReimbursements = reimbursementFromEarning;
    if (activeReimbursements.length === 0 && salaryComponent?.reimbursement) {
        activeReimbursements = salaryComponent.reimbursement.filter(item => item.markAsActive || item.isActive);
    }
    
    return activeReimbursements.reduce((total, component) => {
        const inputValue = reimbursements[component.uuid] || 0;
        const value = parseFloat(inputValue) || 0;
        return total + (value * 12);
    }, 0);
};

export const calculateStatutoryComponents = (statutoryComponentSpk, basicMonthly) => {
    let totalEmployerBenefitsAnnual = 0;
    let totalEmployeeDeductionsAnnual = 0;
    if (!statutoryComponentSpk?.isEnable || basicMonthly <= 0) {
        return { totalEmployerBenefitsAnnual, totalEmployeeDeductionsAnnual };
    }

    const pfWagesMonthly = basicMonthly;
    if (statutoryComponentSpk.tapNumber && statutoryComponentSpk.scpNumber) {
        const employeeContributionMonthly = Math.round(pfWagesMonthly * 0.085);
        totalEmployeeDeductionsAnnual = employeeContributionMonthly * 12;
    }
    
    if (statutoryComponentSpk.tapNumber && statutoryComponentSpk.scpNumber) {
        let employerContributionMonthly = 0;
        if (pfWagesMonthly <= 500) {
            employerContributionMonthly = 57.50;
        } else if (pfWagesMonthly >= 500.01 && pfWagesMonthly <= 1500) {
            employerContributionMonthly = Math.max(57.50, Math.round(pfWagesMonthly * 0.105));
        } else if (pfWagesMonthly >= 1500.01 && pfWagesMonthly <= 2800) {
            employerContributionMonthly = Math.round(pfWagesMonthly * 0.095);
        } else {
            employerContributionMonthly = Math.round(pfWagesMonthly * 0.085);
        }
        totalEmployerBenefitsAnnual += employerContributionMonthly * 12;
    }
    
    if (statutoryComponentSpk.isAdminCharges && statutoryComponentSpk.adminFee) {
        const adminFee = parseFloat(statutoryComponentSpk.adminFee) || 0;
        let adminAnnual = 0;
        if (statutoryComponentSpk.deductionCycle === 'Monthly') {
            adminAnnual = adminFee * 12;
        } else if (statutoryComponentSpk.deductionCycle === 'Annually') {
            adminAnnual = adminFee;
        }
        totalEmployerBenefitsAnnual += adminAnnual;
    }
    
    return { totalEmployerBenefitsAnnual, totalEmployeeDeductionsAnnual };
};

export const getComponentsByKeySalaryDetail = (salaryComponent, key) => {
  const entry = salaryComponent?.earning?.find(e => e[key]);
  return entry?.[key]?.filter(item => item.isActive) ?? [];
};