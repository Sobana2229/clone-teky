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
    calculationMode = 'annual',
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
    fbpSelections,
    statutoryComponentSpk,
    salaryComponent,
    dataEmployeePersonalDetail
}) => {
    return useMemo(() => {
        const totalOneTimeEarnings = calculateOneTimeEarnings(
            salaryComponent, 
            bonuses, 
            commissions, 
            giftCoupons
        );

        if (calculationMode === 'monthly') {
            // MONTHLY-FIRST FLOW: Calculate from individual component inputs
            
            const basicMonthly = parseFloat(formData.basicMonthly) || 0;
            const hraMonthly = parseFloat(formData.hraMonthly) || 0;
            const dearnessAllowanceMonthly = parseFloat(formData.dearnessAllowanceMonthly) || 0;
            const conveyanceAllowanceMonthly = parseFloat(formData.conveyanceAllowanceMonthly) || 0;
            const childrenEducationAllowanceMonthly = parseFloat(formData.childrenEducationAllowanceMonthly) || 0;
            const hostelExpenditureAllowanceMonthly = parseFloat(formData.hostelExpenditureAllowanceMonthly) || 0;
            const transportAllowanceMonthly = parseFloat(formData.transportAllowanceMonthly) || 0;
            const helperAllowanceMonthly = parseFloat(formData.helperAllowanceMonthly) || 0;
            const travellingAllowanceMonthly = parseFloat(formData.travellingAllowanceMonthly) || 0;
            const uniformAllowanceMonthly = parseFloat(formData.uniformAllowanceMonthly) || 0;
            const dailyAllowanceMonthly = parseFloat(formData.dailyAllowanceMonthly) || 0;
            const cityCompensatoryAllowanceMonthly = parseFloat(formData.cityCompensatoryAllowanceMonthly) || 0;
            const overtimeAllowanceMonthly = parseFloat(formData.overtimeAllowanceMonthly) || 0;
            const telephoneAllowanceMonthly = parseFloat(formData.telephoneAllowanceMonthly) || 0;
            const fixedMedicalAllowanceMonthly = parseFloat(formData.fixedMedicalAllowanceMonthly) || 0;
            const projectAllowanceMonthly = parseFloat(formData.projectAllowanceMonthly) || 0;
            const foodAllowanceMonthly = parseFloat(formData.foodAllowanceMonthly) || 0;
            const holidayAllowanceMonthly = parseFloat(formData.holidayAllowanceMonthly) || 0;
            const entertainmentAllowanceMonthly = parseFloat(formData.entertainmentAllowanceMonthly) || 0;
            const foodCouponMonthly = parseFloat(formData.foodCouponMonthly) || 0;
            const researchAllowanceMonthly = parseFloat(formData.researchAllowanceMonthly) || 0;
            const booksAndPeriodicalsAllowanceMonthly = parseFloat(formData.booksAndPeriodicalsAllowanceMonthly) || 0;
            const fuelAllowanceMonthly = parseFloat(formData.fuelAllowanceMonthly) || 0;
            const driverAllowanceMonthly = parseFloat(formData.driverAllowanceMonthly) || 0;
            const leaveTravelAllowanceMonthly = parseFloat(formData.leaveTravelAllowanceMonthly) || 0;
            const vehicleMaintenanceAllowanceMonthly = parseFloat(formData.vehicleMaintenanceAllowanceMonthly) || 0;
            const telephoneAndInternetAllowanceMonthly = parseFloat(formData.telephoneAndInternetAllowanceMonthly) || 0;
            const shiftAllowanceMonthly = parseFloat(formData.shiftAllowanceMonthly) || 0;
            
            const customAllowancesTotal = calculateCustomAllowances(
                salaryComponent, 
                customAllowances, 
                basicMonthly * 12,
                0
            );
            
            const totalReimbursementsAnnual = calculateReimbursements(
                salaryComponent, 
                reimbursements, 
                fbpSelections
            );
            
            const { totalEmployerBenefitsAnnual, totalEmployeeDeductionsAnnual } = calculateStatutoryComponents(
                statutoryComponentSpk, 
                basicMonthly,
                dataEmployeePersonalDetail
            );
            
            const basic = { 
                monthly: basicMonthly, 
                annual: basicMonthly * 12 
            };
            const hra = { 
                monthly: hraMonthly, 
                annual: hraMonthly * 12 
            };
            const dearnessAllowance = { 
                monthly: dearnessAllowanceMonthly, 
                annual: dearnessAllowanceMonthly * 12 
            };
            const conveyanceAllowance = { 
                monthly: conveyanceAllowanceMonthly, 
                annual: conveyanceAllowanceMonthly * 12 
            };
            const childrenEducationAllowance = { 
                monthly: childrenEducationAllowanceMonthly, 
                annual: childrenEducationAllowanceMonthly * 12 
            };
            const hostelExpenditureAllowance = { 
                monthly: hostelExpenditureAllowanceMonthly, 
                annual: hostelExpenditureAllowanceMonthly * 12 
            };
            const transportAllowance = { 
                monthly: transportAllowanceMonthly, 
                annual: transportAllowanceMonthly * 12 
            };
            const helperAllowance = { 
                monthly: helperAllowanceMonthly, 
                annual: helperAllowanceMonthly * 12 
            };
            const travellingAllowance = { 
                monthly: travellingAllowanceMonthly, 
                annual: travellingAllowanceMonthly * 12 
            };
            const uniformAllowance = { 
                monthly: uniformAllowanceMonthly, 
                annual: uniformAllowanceMonthly * 12 
            };
            const dailyAllowance = { 
                monthly: dailyAllowanceMonthly, 
                annual: dailyAllowanceMonthly * 12 
            };
            const cityCompensatoryAllowance = { 
                monthly: cityCompensatoryAllowanceMonthly, 
                annual: cityCompensatoryAllowanceMonthly * 12 
            };
            const overtimeAllowance = { 
                monthly: overtimeAllowanceMonthly, 
                annual: overtimeAllowanceMonthly * 12 
            };
            const telephoneAllowance = { 
                monthly: telephoneAllowanceMonthly, 
                annual: telephoneAllowanceMonthly * 12 
            };
            const fixedMedicalAllowance = { 
                monthly: fixedMedicalAllowanceMonthly, 
                annual: fixedMedicalAllowanceMonthly * 12 
            };
            const projectAllowance = { 
                monthly: projectAllowanceMonthly, 
                annual: projectAllowanceMonthly * 12 
            };
            const foodAllowance = { 
                monthly: foodAllowanceMonthly, 
                annual: foodAllowanceMonthly * 12 
            };
            const holidayAllowance = { 
                monthly: holidayAllowanceMonthly, 
                annual: holidayAllowanceMonthly * 12 
            };
            const entertainmentAllowance = { 
                monthly: entertainmentAllowanceMonthly, 
                annual: entertainmentAllowanceMonthly * 12 
            };
            const foodCoupon = { 
                monthly: foodCouponMonthly, 
                annual: foodCouponMonthly * 12 
            };
            const researchAllowance = { 
                monthly: researchAllowanceMonthly, 
                annual: researchAllowanceMonthly * 12 
            };
            const booksAndPeriodicalsAllowance = { 
                monthly: booksAndPeriodicalsAllowanceMonthly, 
                annual: booksAndPeriodicalsAllowanceMonthly * 12 
            };
            const fuelAllowance = { 
                monthly: fuelAllowanceMonthly, 
                annual: fuelAllowanceMonthly * 12 
            };
            const driverAllowance = { 
                monthly: driverAllowanceMonthly, 
                annual: driverAllowanceMonthly * 12 
            };
            const leaveTravelAllowance = { 
                monthly: leaveTravelAllowanceMonthly, 
                annual: leaveTravelAllowanceMonthly * 12 
            };
            const vehicleMaintenanceAllowance = { 
                monthly: vehicleMaintenanceAllowanceMonthly, 
                annual: vehicleMaintenanceAllowanceMonthly * 12 
            };
            const telephoneAndInternetAllowance = { 
                monthly: telephoneAndInternetAllowanceMonthly, 
                annual: telephoneAndInternetAllowanceMonthly * 12 
            };
            const shiftAllowance = { 
                monthly: shiftAllowanceMonthly, 
                annual: shiftAllowanceMonthly * 12 
            };
            
            const fixedAllowance = { 
                monthly: 0, 
                annual: 0 
            };
            
            const grossSalaryAnnual = basic.annual + hra.annual + dearnessAllowance.annual + 
                conveyanceAllowance.annual + childrenEducationAllowance.annual + hostelExpenditureAllowance.annual + 
                transportAllowance.annual + helperAllowance.annual + travellingAllowance.annual + 
                uniformAllowance.annual + dailyAllowance.annual + cityCompensatoryAllowance.annual + 
                overtimeAllowance.annual + telephoneAllowance.annual + fixedMedicalAllowance.annual + 
                projectAllowance.annual + foodAllowance.annual + holidayAllowance.annual + 
                entertainmentAllowance.annual + researchAllowance.annual + foodCoupon.annual + 
                booksAndPeriodicalsAllowance.annual + fuelAllowance.annual + driverAllowance.annual + 
                leaveTravelAllowance.annual + vehicleMaintenanceAllowance.annual + telephoneAndInternetAllowance.annual + 
                shiftAllowance.annual + customAllowancesTotal + totalReimbursementsAnnual;
            
            const grossSalaryMonthly = grossSalaryAnnual / 12;
            const netSalaryAnnual = grossSalaryAnnual - totalEmployeeDeductionsAnnual;
            const netSalaryMonthly = netSalaryAnnual / 12;
            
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
                    monthly: Math.round(fixedAllowance.monthly), 
                    annual: Math.round(fixedAllowance.annual) 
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
                fixedCTC: 0,
                ctcCalculated
            };
            
        } else {
            // ANNUAL-FIRST FLOW: Original calculation logic
            const ctc = parseFloat(formData.annualCTC) || 0;
            const fixedCTC = ctc - totalOneTimeEarnings;
            
            const basic = calculateBasicSalary(selectedBasicComponent, formData, fixedCTC);
            const hra = calculateHRA(selectedHouseRentAllowanceComponent, formData, fixedCTC, basic.annual);
            const dearnessAllowance = calculateDearnessAllowance(selectedDearnessAllowanceComponent, formData, fixedCTC, basic.annual);
            const conveyanceAllowance = calculateConveyanceAllowance(selectedConveyanceAllowanceComponent, formData, fixedCTC, basic.annual);
            const childrenEducationAllowance = calculateChildrenEducationAllowance(selectedChildrenEducationAllowanceComponent, formData, fixedCTC, basic.annual);
            const hostelExpenditureAllowance = calculateHostelExpenditureAllowance(selectedHostelExpenditureAllowanceComponent, formData, fixedCTC, basic.annual);
            const transportAllowance = calculateTransportAllowance(selectedTransportAllowanceComponent, formData, fixedCTC, basic.annual);
            const helperAllowance = calculateHelperAllowance(selectedHelperAllowanceComponent, formData, fixedCTC, basic.annual);
            const travellingAllowance = calculateTravellingAllowance(selectedTravellingAllowanceComponent, formData, fixedCTC, basic.annual);
            const uniformAllowance = calculateUniformAllowance(selectedUniformAllowanceComponent, formData, fixedCTC, basic.annual);
            const dailyAllowance = calculateDailyAllowance(selectedDailyAllowanceComponent, formData, fixedCTC, basic.annual);
            const cityCompensatoryAllowance = calculateCityCompensatoryAllowance(selectedCityCompensatoryAllowanceComponent, formData, fixedCTC, basic.annual);
            const overtimeAllowance = calculateOvertimeAllowance(selectedOvertimeAllowanceComponent, formData, fixedCTC, basic.annual);
            const telephoneAllowance = calculateTelephoneAllowance(selectedTelephoneAllowanceComponent, formData, fixedCTC, basic.annual);
            const fixedMedicalAllowance = calculateFixedMedicalAllowance(selectedFixedMedicalAllowanceComponent, formData, fixedCTC, basic.annual);
            const projectAllowance = calculateProjectAllowance(selectedProjectAllowanceComponent, formData, fixedCTC, basic.annual);
            const foodAllowance = calculateFoodAllowance(selectedFoodAllowanceComponent, formData, fixedCTC, basic.annual);
            const holidayAllowance = calculateHolidayAllowance(selectedHolidayAllowanceComponent, formData, fixedCTC, basic.annual);
            const entertainmentAllowance = calculateEntertainmentAllowance(selectedEntertainmentAllowanceComponent, formData, fixedCTC, basic.annual);
            const foodCoupon = calculateFoodCoupon(selectedFoodCouponComponent, formData, fixedCTC, basic.annual);
            const researchAllowance = calculateResearchAllowance(selectedResearchAllowanceComponent, formData, fixedCTC, basic.annual);
            const booksAndPeriodicalsAllowance = calculateBooksAndPeriodicalsAllowance(selectedBooksAndPeriodicalsAllowanceComponent, formData, fixedCTC, basic.annual);
            const fuelAllowance = calculateFuelAllowance(selectedFuelAllowanceComponent, formData, fixedCTC, basic.annual);
            const driverAllowance = calculateDriverAllowance(selectedDriverAllowanceComponent, formData, fixedCTC, basic.annual);
            const leaveTravelAllowance = calculateLeaveTravelAllowance(selectedLeaveTravelAllowanceComponent, formData, fixedCTC, basic.annual);
            const vehicleMaintenanceAllowance = calculateVehicleMaintenanceAllowance(selectedVehicleMaintenanceAllowanceComponent, formData, fixedCTC, basic.annual);
            const telephoneAndInternetAllowance = calculateTelephoneAndInternetAllowance(selectedTelephoneAndInternetAllowanceComponent, formData, fixedCTC, basic.annual);
            const shiftAllowance = calculateShiftAllowance(selectedShiftAllowanceComponent, formData, fixedCTC, basic.annual);
            
            const customAllowancesTotal = calculateCustomAllowances(
                salaryComponent, 
                customAllowances, 
                basic.annual, 
                fixedCTC
            );
            
            const totalReimbursementsAnnual = calculateReimbursements(
                salaryComponent, 
                reimbursements, 
                fbpSelections
            );
            
            const { totalEmployerBenefitsAnnual, totalEmployeeDeductionsAnnual } = calculateStatutoryComponents(
                statutoryComponentSpk, 
                basic.monthly,
                dataEmployeePersonalDetail
            );
            
            const fixedAllowanceAnnual = Math.max(0, 
                fixedCTC - basic.annual - hra.annual - dearnessAllowance.annual - conveyanceAllowance.annual - childrenEducationAllowance.annual - hostelExpenditureAllowance.annual - transportAllowance.annual - helperAllowance.annual - travellingAllowance.annual - uniformAllowance.annual - dailyAllowance.annual - cityCompensatoryAllowance.annual - overtimeAllowance.annual - telephoneAllowance.annual - fixedMedicalAllowance.annual - projectAllowance.annual - foodAllowance.annual - holidayAllowance.annual - entertainmentAllowance.annual - foodCoupon.annual - booksAndPeriodicalsAllowance.annual - researchAllowance.annual - fuelAllowance.annual - driverAllowance.annual - leaveTravelAllowance.annual - vehicleMaintenanceAllowance.annual - telephoneAndInternetAllowance.annual - shiftAllowance.annual - customAllowancesTotal - totalReimbursementsAnnual
            );
            const fixedAllowanceMonthly = fixedAllowanceAnnual / 12;
            
            const grossSalaryAnnual = basic.annual + hra.annual + dearnessAllowance.annual + conveyanceAllowance.annual + childrenEducationAllowance.annual + hostelExpenditureAllowance.annual + transportAllowance.annual + helperAllowance.annual + travellingAllowance.annual + uniformAllowance.annual + dailyAllowance.annual + cityCompensatoryAllowance.annual + overtimeAllowance.annual + telephoneAllowance.annual + fixedMedicalAllowance.annual + projectAllowance.annual + foodAllowance.annual + holidayAllowance.annual + entertainmentAllowance.annual + researchAllowance.annual + foodCoupon.annual + booksAndPeriodicalsAllowance.annual + fuelAllowance.annual + driverAllowance.annual + leaveTravelAllowance.annual + vehicleMaintenanceAllowance.annual + telephoneAndInternetAllowance.annual + shiftAllowance.annual + customAllowancesTotal + totalReimbursementsAnnual + fixedAllowanceAnnual;
            const grossSalaryMonthly = grossSalaryAnnual / 12;
            const netSalaryAnnual = grossSalaryAnnual - totalEmployeeDeductionsAnnual;
            const netSalaryMonthly = netSalaryAnnual / 12;
            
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
        }
    }, [
        formData,
        calculationMode,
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
        fbpSelections,
        statutoryComponentSpk,
        salaryComponent,
        dataEmployeePersonalDetail
    ]);
};