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
    calculateProjectAllowance,
    calculateFoodAllowance,
    calculateHolidayAllowance,
    calculateEntertainmentAllowance,
    calculateFoodCoupon,
    calculateResearchAllowance,
    calculateBooksAndPeriodicalsAllowance,
    calculateFuelAllowance,
    calculateDriverAllowance,
    calculateLeaveTravelAllowance,
    calculateVehicleMaintenanceAllowance,
    calculateTelephoneAndInternetAllowance,
    calculateShiftAllowance,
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
    selectedProjectAllowanceComponent,
    selectedFoodAllowanceComponent,
    selectedHolidayAllowanceComponent,
    selectedEntertainmentAllowanceComponent,
    selectedFoodCouponComponent,
    selectedResearchAllowanceComponent,
    selectedBooksAndPeriodicalsAllowanceComponent,
    selectedFuelAllowanceComponent,
    selectedDriverAllowanceComponent,
    selectedLeaveTravelAllowanceComponent,
    selectedVehicleMaintenanceAllowanceComponent,
    selectedTelephoneAndInternetAllowanceComponent,
    selectedShiftAllowanceComponent,
    customAllowances,
    bonuses,
    commissions,
    giftCoupons,
    reimbursements,
    statutoryComponentSpk,
    salaryComponent,
    dataEmployeePersonalDetail
}) => {
    return useMemo(() => {
        const ctc = parseFloat(formData.annualCTC) || 0;
        
        // Calculate bonus amount
        const totalOneTimeEarnings = calculateOneTimeEarnings(
            salaryComponent, 
            bonuses, 
            commissions, 
            giftCoupons
        );
        const fixedCTC = ctc - totalOneTimeEarnings;
        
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

        // Calculate Project Allowance
        const projectAllowance = calculateProjectAllowance(selectedProjectAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Food Allowance
        const foodAllowance = calculateFoodAllowance(selectedFoodAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Holiday Allowance
        const holidayAllowance = calculateHolidayAllowance(selectedHolidayAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Entertainment Allowance
        const entertainmentAllowance = calculateEntertainmentAllowance(selectedEntertainmentAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Food Coupon
        const foodCoupon = calculateFoodCoupon(selectedFoodCouponComponent, formData, fixedCTC, basic.annual);

        // Calculate Research Allowance
        const researchAllowance = calculateResearchAllowance(selectedResearchAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Books And Periodicals Allowance
        const booksAndPeriodicalsAllowance = calculateBooksAndPeriodicalsAllowance(selectedBooksAndPeriodicalsAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Fuel Allowance
        const fuelAllowance = calculateFuelAllowance(selectedFuelAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Driver Allowance
        const driverAllowance = calculateDriverAllowance(selectedDriverAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Leave Travel Allowance
        const leaveTravelAllowance = calculateLeaveTravelAllowance(selectedLeaveTravelAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Vehicle Maintenance Allowance
        const vehicleMaintenanceAllowance = calculateVehicleMaintenanceAllowance(selectedVehicleMaintenanceAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Telephone And Internet Allowance
        const telephoneAndInternetAllowance = calculateTelephoneAndInternetAllowance(selectedTelephoneAndInternetAllowanceComponent, formData, fixedCTC, basic.annual);

        // Calculate Shift Allowance
        const shiftAllowance = calculateShiftAllowance(selectedShiftAllowanceComponent, formData, fixedCTC, basic.annual);
        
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
            basic.monthly,
            dataEmployeePersonalDetail
        );
        
        // Calculate fixed allowance
        const fixedAllowanceAnnual = Math.max(0, 
            fixedCTC - basic.annual - hra.annual - dearnessAllowance.annual - conveyanceAllowance.annual - childrenEducationAllowance.annual - hostelExpenditureAllowance.annual - transportAllowance.annual - helperAllowance.annual - travellingAllowance.annual - uniformAllowance.annual - dailyAllowance.annual - cityCompensatoryAllowance.annual - overtimeAllowance.annual - telephoneAllowance.annual - fixedMedicalAllowance.annual - projectAllowance.annual - foodAllowance.annual - holidayAllowance.annual - entertainmentAllowance.annual - foodCoupon.annual - booksAndPeriodicalsAllowance.annual - researchAllowance.annual - fuelAllowance.annual - driverAllowance.annual - leaveTravelAllowance.annual - vehicleMaintenanceAllowance.annual - telephoneAndInternetAllowance.annual - shiftAllowance.annual - customAllowancesTotal - totalReimbursementsAnnual
        );
        const fixedAllowanceMonthly = fixedAllowanceAnnual / 12;
        
        // Calculate gross and net salary
        const grossSalaryAnnual = basic.annual + hra.annual + dearnessAllowance.annual + conveyanceAllowance.annual + childrenEducationAllowance.annual + hostelExpenditureAllowance.annual + transportAllowance.annual + helperAllowance.annual + travellingAllowance.annual + uniformAllowance.annual + dailyAllowance.annual + cityCompensatoryAllowance.annual + overtimeAllowance.annual + telephoneAllowance.annual + fixedMedicalAllowance.annual + projectAllowance.annual + foodAllowance.annual + holidayAllowance.annual + entertainmentAllowance.annual + researchAllowance.annual + foodCoupon.annual + booksAndPeriodicalsAllowance.annual + fuelAllowance.annual + driverAllowance.annual + leaveTravelAllowance.annual + vehicleMaintenanceAllowance.annual + telephoneAndInternetAllowance.annual + shiftAllowance.annual + customAllowancesTotal + totalReimbursementsAnnual + fixedAllowanceAnnual;
        const grossSalaryMonthly = grossSalaryAnnual / 12;
        const netSalaryAnnual = grossSalaryAnnual - totalEmployeeDeductionsAnnual;
        const netSalaryMonthly = netSalaryAnnual / 12;
        
        // Calculate final amounts
        const ctcCalculated = grossSalaryAnnual + totalOneTimeEarnings;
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
            projectAllowance: { 
                monthly: Math.round(projectAllowance.monthly), 
                annual: Math.round(projectAllowance.annual) 
            },
            foodAllowance: { 
                monthly: Math.round(foodAllowance.monthly), 
                annual: Math.round(foodAllowance.annual) 
            },
            holidayAllowance: { 
                monthly: Math.round(holidayAllowance.monthly), 
                annual: Math.round(holidayAllowance.annual) 
            },
            entertainmentAllowance: { 
                monthly: Math.round(entertainmentAllowance.monthly), 
                annual: Math.round(entertainmentAllowance.annual) 
            },
            foodCoupon: { 
                monthly: Math.round(foodCoupon.monthly), 
                annual: Math.round(foodCoupon.annual) 
            },
            researchAllowance: { 
                monthly: Math.round(researchAllowance.monthly), 
                annual: Math.round(researchAllowance.annual) 
            },
            booksAndPeriodicalsAllowance: { 
                monthly: Math.round(booksAndPeriodicalsAllowance.monthly), 
                annual: Math.round(booksAndPeriodicalsAllowance.annual) 
            },
            fuelAllowance: { 
                monthly: Math.round(fuelAllowance.monthly), 
                annual: Math.round(fuelAllowance.annual) 
            },
            driverAllowance: { 
                monthly: Math.round(driverAllowance.monthly), 
                annual: Math.round(driverAllowance.annual) 
            },
            leaveTravelAllowance: { 
                monthly: Math.round(leaveTravelAllowance.monthly), 
                annual: Math.round(leaveTravelAllowance.annual) 
            },
            vehicleMaintenanceAllowance: { 
                monthly: Math.round(vehicleMaintenanceAllowance.monthly), 
                annual: Math.round(vehicleMaintenanceAllowance.annual) 
            },
            telephoneAndInternetAllowance: { 
                monthly: Math.round(telephoneAndInternetAllowance.monthly), 
                annual: Math.round(telephoneAndInternetAllowance.annual) 
            },
            shiftAllowance: { 
                monthly: Math.round(shiftAllowance.monthly), 
                annual: Math.round(shiftAllowance.annual) 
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
            totalOneTimeEarnings,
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
        selectedProjectAllowanceComponent,
        selectedFoodAllowanceComponent,
        selectedHolidayAllowanceComponent,
        selectedEntertainmentAllowanceComponent,
        selectedFoodCouponComponent,
        selectedResearchAllowanceComponent,
        selectedBooksAndPeriodicalsAllowanceComponent,
        selectedFuelAllowanceComponent,
        selectedDriverAllowanceComponent,
        selectedLeaveTravelAllowanceComponent,
        selectedVehicleMaintenanceAllowanceComponent,
        selectedTelephoneAndInternetAllowanceComponent,
        selectedShiftAllowanceComponent,
        customAllowances,
        bonuses,
        commissions,
        giftCoupons,
        reimbursements,
        statutoryComponentSpk,
        salaryComponent
    ]);
};