import React, { useState, useEffect } from 'react';
import ButtonReusable from '../buttonReusable';
import employeeStoreManagements from '../../../store/tdPayroll/employee';
import { toast } from "react-toastify";
import salaryComponentStoreManagements from '../../../store/tdPayroll/setting/salaryComponent';
import CustomAllowanceRows from './salaryDetail/customAllowanceRows';
import ReimbursementRows from './salaryDetail/reimbursementRows';
import BenefitRows from './salaryDetail/benefitRows';
import statutoryComponentStoreManagements from '../../../store/tdPayroll/setting/statutoryComponent';
import { useSalaryCalculations } from '../../../../service/salaryEmployeeDetail/useSalaryCalculations';
import { useErrorHandling } from '../../../../service/salaryEmployeeDetail/useErrorHandlingSalaryCalculations';
import { getComponentsByKeySalaryDetail } from '../../../../service/salaryEmployeeDetail/salaryCalculations';
import OneTimeEarningsRows from './salaryDetail/oneTimeEarningsRowsRows';
import EarningRow from './salaryDetail/earningRow';
import { Info } from '@phosphor-icons/react';
import ReimbursementFbpRows from './salaryDetail/reimbursementFbpRows';
import ReuseableInput from '../reuseableInput';
import { CustomToast } from '../customToast';

function SalaryDetails({cancel, uuid, isRevise}) {
    const { 
        updateSalaryDetailEmployee, 
        getSalaryDetailEmployee, 
        dataEmployeeSalaryDetail, 
        dataBasicSalaryComponent, 
        dataCustomAllowanceSalaryComponent, 
        dataBonusComponent, 
        dataReimbursementComponent, 
        dataHouseRentAllowanceComponent,
        dataDearnessAllowanceComponent,
        dataConveyanceAllowanceComponent,
        dataChildrenEducationAllowanceComponent,
        dataHostelExpenditureAllowanceComponent,
        dataTransportAllowanceComponent,
        dataHelperAllowanceComponent,
        dataTravellingAllowanceComponent,
        dataUniformAllowanceComponent,
        dataDailyAllowanceComponent,
        dataCityCompensatoryAllowanceComponent,
        dataOvertimeAllowanceComponent,
        dataTelephoneAllowanceComponent,
        dataFixedMedicalAllowanceComponent,
        dataProjectAllowanceComponent,
        dataFoodAllowanceComponent,
        dataHolidayAllowanceComponent,
        dataEntertainmentAllowanceComponent,
        dataFoodCouponComponent,
        dataResearchAllowanceComponent,
        dataBooksAndPeriodicalsAllowanceComponent,
        dataFuelAllowanceComponent,
        dataDriverAllowanceComponent,
        dataLeaveTravelAllowanceComponent,
        dataVehicleMaintenanceAllowanceComponent,
        dataTelephoneAndInternetAllowanceComponent,
        dataShiftAllowanceComponent,
        dataCommissionComponent, 
        dataGiftCouponsComponent,
        dataEmployeePersonalDetail
    } = employeeStoreManagements();
    const { fetchAllSalaryComponent , salaryComponent } = salaryComponentStoreManagements();
    const { fetchStatutoryComponent, statutoryComponentSpk } = statutoryComponentStoreManagements();
    const [selectedBasicComponent, setSelectedBasicComponent] = useState(null);
    const [selectedHouseRentAllowanceComponent, setSelectedHouseRentAllowanceComponent] = useState(null);
    const [selectedDearnessAllowanceComponent, setSelectedDearnessAllowanceComponent] = useState(null);
    const [selectedConveyanceAllowanceComponent, setSelectedConveyanceAllowanceComponent] = useState(null);
    const [selectedChildrenEducationAllowanceComponent, setSelectedChildrenEducationAllowanceComponent] = useState(null);
    const [selectedHostelExpenditureAllowanceComponent, setSelectedHostelExpenditureAllowanceComponent] = useState(null);
    const [selectedTransportAllowanceComponent, setSelectedTransportAllowanceComponent] = useState(null);
    const [selectedHelperAllowanceComponent, setSelectedHelperAllowanceComponent] = useState(null);
    const [selectedTravellingAllowanceComponent, setSelectedTravellingAllowanceComponent] = useState(null);
    const [selectedUniformAllowanceComponent, setSelectedUniformAllowanceComponent] = useState(null);
    const [selectedDailyAllowanceComponent, setSelectedDailyAllowanceComponent] = useState(null);
    const [selectedCityCompensatoryAllowanceComponent, setSelectedCityCompensatoryAllowanceComponent] = useState(null);
    const [selectedOvertimeAllowanceComponent, setSelectedOvertimeAllowanceComponent] = useState(null);
    const [selectedTelephoneAllowanceComponent, setSelectedTelephoneAllowanceComponent] = useState(null);
    const [selectedFixedMedicalAllowanceComponent, setSelectedFixedMedicalAllowanceComponent] = useState(null);
    const [selectedProjectAllowanceComponent, setSelectedProjectAllowanceComponent] = useState(null);
    const [selectedFoodAllowanceComponent, setSelectedFoodAllowanceComponent] = useState(null);
    const [selectedHolidayAllowanceComponent, setSelectedHolidayAllowanceComponent] = useState(null);
    const [selectedEntertainmentAllowanceComponent, setSelectedEntertainmentAllowanceComponent] = useState(null);
    const [selectedFoodCouponComponent, setSelectedFoodCouponComponent] = useState(null);
    const [selectedResearchAllowanceComponent, setSelectedResearchAllowanceComponent] = useState(null);
    const [selectedBooksAndPeriodicalsAllowanceComponent, setSelectedBooksAndPeriodicalsAllowanceComponent] = useState(null);
    const [selectedFuelAllowanceComponent, setSelectedFuelAllowanceComponent] = useState(null);
    const [selectedDriverAllowanceComponent, setSelectedDriverAllowanceComponent] = useState(null);
    const [selectedLeaveTravelAllowanceComponent, setSelectedLeaveTravelAllowanceComponent] = useState(null);
    const [selectedVehicleMaintenanceAllowanceComponent, setSelectedVehicleMaintenanceAllowanceComponent] = useState(null);
    const [selectedTelephoneAndInternetAllowanceComponent, setSelectedTelephoneAndInternetAllowanceComponent] = useState(null);
    const [selectedShiftAllowanceComponent, setSelectedShiftAllowanceComponent] = useState(null);
    const [customAllowances, setCustomAllowances] = useState({});
    const [bonuses, setBonuses] = useState({});
    const [commissions, setCommissions] = useState({});
    const [giftCoupons, setGiftCoupons] = useState({});
    const [formData, setFormData] = useState({
        annualCTC: '',
        basicPercentage: '50',
        basicAmount: '',
        hraPercentage: '50',
        hraAmount: '',
        dearnessAllowancePercentage: '50',
        dearnessAllowanceAmount: '',
        conveyanceAllowancePercentage: '50',
        conveyanceAllowanceAmount: '',
        childrenEducationAllowancePercentage: '50',
        childrenEducationAllowanceAmount: '',
        hostelExpenditureAllowancePercentage: '50',
        hostelExpenditureAllowanceAmount: '',
        transportAllowancePercentage: '50',
        transportAllowanceAmount: '',
        helperAllowancePercentage: '50',
        helperAllowanceAmount: '',
        travellingAllowancePercentage: '50',
        travellingAllowanceAmount: '',
        uniformAllowancePercentage: '50',
        uniformAllowanceAmount: '',
        dailyAllowancePercentage: '50',
        dailyAllowanceAmount: '',
        cityCompensatoryAllowancePercentage: '50',
        cityCompensatoryAllowanceAmount: '',
        overtimeAllowancePercentage: '50',
        overtimeAllowanceAmount: '',
        telephoneAllowancePercentage: '50',
        telephoneAllowanceAmount: '',
        fixedMedicalAllowancePercentage: '50',
        fixedMedicalAllowanceAmount: '',
        projectAllowancePercentage: '50',
        projectAllowanceAmount: '',
        foodAllowancePercentage: '50',
        foodAllowanceAmount: '',
        holidayAllowancePercentage: '50',
        holidayAllowanceAmount: '',
        entertainmentAllowancePercentage: '50',
        entertainmentAllowanceAmount: '',
        foodCouponPercentage: '50',
        foodCouponAmount: '',
        researchAllowancePercentage: '50',
        researchAllowanceAmount: '',
        booksAndPeriodicalsAllowancePercentage: '50',
        booksAndPeriodicalsAllowanceAmount: '',
        fuelAllowancePercentage: '50',
        fuelAllowanceAmount: '',
        driverAllowancePercentage: '50',
        driverAllowanceAmount: '',
        leaveTravelAllowancePercentage: '50',
        leaveTravelAllowanceAmount: '',
        vehicleMaintenanceAllowancePercentage: '50',
        vehicleMaintenanceAllowanceAmount: '',
        telephoneAndInternetAllowancePercentage: '50',
        telephoneAndInternetAllowanceAmount: '',
        shiftAllowancePercentage: '50',
        shiftAllowanceAmount: '',
        revisionType: 'amount',
        revisePercetage: '',
        revisedSalaryEffectiveFrom: "",
        resultCalculateAnnualCTC: "",
    });
    const [reimbursements, setReimbursements] = useState({});
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [benefits, setBenefits] = useState({});
    const [includeOneTimeEarnings, setIncludeOneTimeEarnings] = useState(false);
    const [fbpSelections, setFbpSelections] = useState({});
    const [calculationMode, setCalculationMode] = useState('annual');

    // Calculate fixed CTC by subtracting one-time earnings
    const totalOneTimeEarnings = 
        Object.values(bonuses).reduce((sum, bonus) => sum + parseFloat(bonus.amount || 0), 0) +
        Object.values(commissions).reduce((sum, comm) => sum + parseFloat(comm.amount || 0), 0) +
        Object.values(giftCoupons).reduce((sum, gift) => sum + parseFloat(gift.amount || 0), 0);

    const formDataForCalculation = calculationMode === 'annual' ? {
        ...formData,
        fixedCTC: parseFloat(formData.annualCTC || 0) - totalOneTimeEarnings
    } : {
        ...formData,
        // Convert annual amounts to monthly for existing data
        basicMonthly: formData.basicMonthly || ((parseFloat(formData.basicAmount) || 0) / 12).toString(),
        hraMonthly: formData.hraMonthly || ((parseFloat(formData.hraAmount) || 0) / 12).toString(),
        dearnessAllowanceMonthly: formData.dearnessAllowanceMonthly || ((parseFloat(formData.dearnessAllowanceAmount) || 0) / 12).toString(),
        conveyanceAllowanceMonthly: formData.conveyanceAllowanceMonthly || ((parseFloat(formData.conveyanceAllowanceAmount) || 0) / 12).toString(),
        childrenEducationAllowanceMonthly: formData.childrenEducationAllowanceMonthly || ((parseFloat(formData.childrenEducationAllowanceAmount) || 0) / 12).toString(),
        hostelExpenditureAllowanceMonthly: formData.hostelExpenditureAllowanceMonthly || ((parseFloat(formData.hostelExpenditureAllowanceAmount) || 0) / 12).toString(),
        transportAllowanceMonthly: formData.transportAllowanceMonthly || ((parseFloat(formData.transportAllowanceAmount) || 0) / 12).toString(),
        helperAllowanceMonthly: formData.helperAllowanceMonthly || ((parseFloat(formData.helperAllowanceAmount) || 0) / 12).toString(),
        travellingAllowanceMonthly: formData.travellingAllowanceMonthly || ((parseFloat(formData.travellingAllowanceAmount) || 0) / 12).toString(),
        uniformAllowanceMonthly: formData.uniformAllowanceMonthly || ((parseFloat(formData.uniformAllowanceAmount) || 0) / 12).toString(),
        dailyAllowanceMonthly: formData.dailyAllowanceMonthly || ((parseFloat(formData.dailyAllowanceAmount) || 0) / 12).toString(),
        cityCompensatoryAllowanceMonthly: formData.cityCompensatoryAllowanceMonthly || ((parseFloat(formData.cityCompensatoryAllowanceAmount) || 0) / 12).toString(),
        overtimeAllowanceMonthly: formData.overtimeAllowanceMonthly || ((parseFloat(formData.overtimeAllowanceAmount) || 0) / 12).toString(),
        telephoneAllowanceMonthly: formData.telephoneAllowanceMonthly || ((parseFloat(formData.telephoneAllowanceAmount) || 0) / 12).toString(),
        fixedMedicalAllowanceMonthly: formData.fixedMedicalAllowanceMonthly || ((parseFloat(formData.fixedMedicalAllowanceAmount) || 0) / 12).toString(),
        projectAllowanceMonthly: formData.projectAllowanceMonthly || ((parseFloat(formData.projectAllowanceAmount) || 0) / 12).toString(),
        foodAllowanceMonthly: formData.foodAllowanceMonthly || ((parseFloat(formData.foodAllowanceAmount) || 0) / 12).toString(),
        holidayAllowanceMonthly: formData.holidayAllowanceMonthly || ((parseFloat(formData.holidayAllowanceAmount) || 0) / 12).toString(),
        entertainmentAllowanceMonthly: formData.entertainmentAllowanceMonthly || ((parseFloat(formData.entertainmentAllowanceAmount) || 0) / 12).toString(),
        foodCouponMonthly: formData.foodCouponMonthly || ((parseFloat(formData.foodCouponAmount) || 0) / 12).toString(),
        researchAllowanceMonthly: formData.researchAllowanceMonthly || ((parseFloat(formData.researchAllowanceAmount) || 0) / 12).toString(),
        booksAndPeriodicalsAllowanceMonthly: formData.booksAndPeriodicalsAllowanceMonthly || ((parseFloat(formData.booksAndPeriodicalsAllowanceAmount) || 0) / 12).toString(),
        fuelAllowanceMonthly: formData.fuelAllowanceMonthly || ((parseFloat(formData.fuelAllowanceAmount) || 0) / 12).toString(),
        driverAllowanceMonthly: formData.driverAllowanceMonthly || ((parseFloat(formData.driverAllowanceAmount) || 0) / 12).toString(),
        leaveTravelAllowanceMonthly: formData.leaveTravelAllowanceMonthly || ((parseFloat(formData.leaveTravelAllowanceAmount) || 0) / 12).toString(),
        vehicleMaintenanceAllowanceMonthly: formData.vehicleMaintenanceAllowanceMonthly || ((parseFloat(formData.vehicleMaintenanceAllowanceAmount) || 0) / 12).toString(),
        telephoneAndInternetAllowanceMonthly: formData.telephoneAndInternetAllowanceMonthly || ((parseFloat(formData.telephoneAndInternetAllowanceAmount) || 0) / 12).toString(),
        shiftAllowanceMonthly: formData.shiftAllowanceMonthly || ((parseFloat(formData.shiftAllowanceAmount) || 0) / 12).toString(),
        fixedCTC: 0
    };

    const calculations = useSalaryCalculations({
        formData: formDataForCalculation,
        calculationMode, // Pass mode to hook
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
    });


    const { hasCalculationError } = useErrorHandling(calculations, formData, isDataLoaded);

    useEffect(() => {
        const fetchAllData = async () => {
            if (!uuid) return;
            const access_token = localStorage.getItem("accessToken");
            if (!access_token) return;
            try {
                await getSalaryDetailEmployee(access_token, uuid, isRevise);
                await new Promise(resolve => setTimeout(resolve, 300));
                if (!salaryComponent?.earning || salaryComponent.earning.length === 0) {
                    await fetchAllSalaryComponent(access_token);
                }
                await new Promise(resolve => setTimeout(resolve, 300));
                if (!statutoryComponentSpk?.earning || statutoryComponentSpk.earning.length === 0) {
                    await fetchStatutoryComponent(access_token, "spk", uuid);
                }
            } catch (error) {
                console.error('❌ Data fetch error:', error);
            }
        };
        const timeoutId = setTimeout(fetchAllData, 500);
        return () => clearTimeout(timeoutId);
    }, [uuid, isRevise]);

    useEffect(() => {
        if (dataEmployeeSalaryDetail) {
            // ✅ SET calculationMode dari DB
            if (dataEmployeeSalaryDetail.calculationMode) {
                setCalculationMode(dataEmployeeSalaryDetail.calculationMode);
            }
            
            setFormData(prevFormData => ({
                ...prevFormData,
                annualCTC: dataEmployeeSalaryDetail.annualCTC?.toString() || '',
                basicPercentage: dataEmployeeSalaryDetail.basicPercentage?.toString() || '50',
                basicAmount: dataEmployeeSalaryDetail.basicAmount?.toString() || '',
                hraPercentage: dataEmployeeSalaryDetail.hraPercentage?.toString() || '',
                hraAmount: dataEmployeeSalaryDetail.hraAmount?.toString() || '',
                dearnessAllowancePercentage: dataEmployeeSalaryDetail.dearnessAllowancePercentage?.toString() || '100',
                dearnessAllowanceAmount: dataEmployeeSalaryDetail.dearnessAllowanceAmount?.toString() || '',
                conveyanceAllowancePercentage: dataEmployeeSalaryDetail.conveyanceAllowancePercentage?.toString() || '',
                conveyanceAllowanceAmount: dataEmployeeSalaryDetail.conveyanceAllowanceAmount?.toString() || '',
                childrenEducationAllowancePercentage: dataEmployeeSalaryDetail.childrenEducationAllowancePercentage?.toString() || '',
                childrenEducationAllowanceAmount: dataEmployeeSalaryDetail.childrenEducationAllowanceAmount?.toString() || '',
                hostelExpenditureAllowancePercentage: dataEmployeeSalaryDetail.hostelExpenditureAllowancePercentage?.toString() || '',
                hostelExpenditureAllowanceAmount: dataEmployeeSalaryDetail.hostelExpenditureAllowanceAmount?.toString() || '',
                transportAllowancePercentage: dataEmployeeSalaryDetail.transportAllowancePercentage?.toString() || '',
                transportAllowanceAmount: dataEmployeeSalaryDetail.transportAllowanceAmount?.toString() || '',
                helperAllowancePercentage: dataEmployeeSalaryDetail.helperAllowancePercentage?.toString() || '',
                helperAllowanceAmount: dataEmployeeSalaryDetail.helperAllowanceAmount?.toString() || '',
                travellingAllowancePercentage: dataEmployeeSalaryDetail.travellingAllowancePercentage?.toString() || '',
                travellingAllowanceAmount: dataEmployeeSalaryDetail.travellingAllowanceAmount?.toString() || '',
                uniformAllowancePercentage: dataEmployeeSalaryDetail.uniformAllowancePercentage?.toString() || '',
                uniformAllowanceAmount: dataEmployeeSalaryDetail.uniformAllowanceAmount?.toString() || '',
                dailyAllowancePercentage: dataEmployeeSalaryDetail.dailyAllowancePercentage?.toString() || '',
                dailyAllowanceAmount: dataEmployeeSalaryDetail.dailyAllowanceAmount?.toString() || '',
                cityCompensatoryAllowancePercentage: dataEmployeeSalaryDetail.cityCompensatoryAllowancePercentage?.toString() || '',
                cityCompensatoryAllowanceAmount: dataEmployeeSalaryDetail.cityCompensatoryAllowanceAmount?.toString() || '',
                overtimeAllowancePercentage: dataEmployeeSalaryDetail.overtimeAllowancePercentage?.toString() || '',
                overtimeAllowanceAmount: dataEmployeeSalaryDetail.overtimeAllowanceAmount?.toString() || '',
                telephoneAllowancePercentage: dataEmployeeSalaryDetail.telephoneAllowancePercentage?.toString() || '',
                telephoneAllowanceAmount: dataEmployeeSalaryDetail.telephoneAllowanceAmount?.toString() || '',
                fixedMedicalAllowancePercentage: dataEmployeeSalaryDetail.fixedMedicalAllowancePercentage?.toString() || '',
                fixedMedicalAllowanceAmount: dataEmployeeSalaryDetail.fixedMedicalAllowanceAmount?.toString() || '',
                projectAllowancePercentage: dataEmployeeSalaryDetail.projectAllowancePercentage?.toString() || '',
                projectAllowanceAmount: dataEmployeeSalaryDetail.projectAllowanceAmount?.toString() || '',
                foodAllowancePercentage: dataEmployeeSalaryDetail.foodAllowancePercentage?.toString() || '',
                foodAllowanceAmount: dataEmployeeSalaryDetail.foodAllowanceAmount?.toString() || '',
                holidayAllowancePercentage: dataEmployeeSalaryDetail.holidayAllowancePercentage?.toString() || '',
                holidayAllowanceAmount: dataEmployeeSalaryDetail.holidayAllowanceAmount?.toString() || '',
                entertainmentAllowancePercentage: dataEmployeeSalaryDetail.entertainmentAllowancePercentage?.toString() || '',
                entertainmentAllowanceAmount: dataEmployeeSalaryDetail.entertainmentAllowanceAmount?.toString() || '',
                foodCouponPercentage: dataEmployeeSalaryDetail.foodCouponPercentage?.toString() || '',
                foodCouponAmount: dataEmployeeSalaryDetail.foodCouponAmount?.toString() || '',
                researchAllowancePercentage: dataEmployeeSalaryDetail.researchAllowancePercentage?.toString() || '',
                researchAllowanceAmount: dataEmployeeSalaryDetail.researchAllowanceAmount?.toString() || '',
                booksAndPeriodicalsAllowancePercentage: dataEmployeeSalaryDetail.booksAndPeriodicalsAllowancePercentage?.toString() || '',
                booksAndPeriodicalsAllowanceAmount: dataEmployeeSalaryDetail.booksAndPeriodicalsAllowanceAmount?.toString() || '',
                fuelAllowancePercentage: dataEmployeeSalaryDetail.fuelAllowancePercentage?.toString() || '',
                fuelAllowanceAmount: dataEmployeeSalaryDetail.fuelAllowanceAmount?.toString() || '',
                driverAllowancePercentage: dataEmployeeSalaryDetail.driverAllowancePercentage?.toString() || '',
                driverAllowanceAmount: dataEmployeeSalaryDetail.driverAllowanceAmount?.toString() || '',
                leaveTravelAllowancePercentage: dataEmployeeSalaryDetail.leaveTravelAllowancePercentage?.toString() || '',
                leaveTravelAllowanceAmount: dataEmployeeSalaryDetail.leaveTravelAllowanceAmount?.toString() || '',
                vehicleMaintenanceAllowancePercentage: dataEmployeeSalaryDetail.vehicleMaintenanceAllowancePercentage?.toString() || '',
                vehicleMaintenanceAllowanceAmount: dataEmployeeSalaryDetail.vehicleMaintenanceAllowanceAmount?.toString() || '',
                telephoneAndInternetAllowancePercentage: dataEmployeeSalaryDetail.telephoneAndInternetAllowancePercentage?.toString() || '',
                telephoneAndInternetAllowanceAmount: dataEmployeeSalaryDetail.telephoneAndInternetAllowanceAmount?.toString() || '',
                shiftAllowancePercentage: dataEmployeeSalaryDetail.shiftAllowancePercentage?.toString() || '',
                shiftAllowanceAmount: dataEmployeeSalaryDetail.shiftAllowanceAmount?.toString() || '',
                // ✅ ADD monthly fields
                basicMonthly: dataEmployeeSalaryDetail.basicMonthly?.toString() || '',
                hraMonthly: dataEmployeeSalaryDetail.hraMonthly?.toString() || '',
                dearnessAllowanceMonthly: dataEmployeeSalaryDetail.dearnessAllowanceMonthly?.toString() || '',
                conveyanceAllowanceMonthly: dataEmployeeSalaryDetail.conveyanceAllowanceMonthly?.toString() || '',
                childrenEducationAllowanceMonthly: dataEmployeeSalaryDetail.childrenEducationAllowanceMonthly?.toString() || '',
                hostelExpenditureAllowanceMonthly: dataEmployeeSalaryDetail.hostelExpenditureAllowanceMonthly?.toString() || '',
                transportAllowanceMonthly: dataEmployeeSalaryDetail.transportAllowanceMonthly?.toString() || '',
                helperAllowanceMonthly: dataEmployeeSalaryDetail.helperAllowanceMonthly?.toString() || '',
                travellingAllowanceMonthly: dataEmployeeSalaryDetail.travellingAllowanceMonthly?.toString() || '',
                uniformAllowanceMonthly: dataEmployeeSalaryDetail.uniformAllowanceMonthly?.toString() || '',
                dailyAllowanceMonthly: dataEmployeeSalaryDetail.dailyAllowanceMonthly?.toString() || '',
                cityCompensatoryAllowanceMonthly: dataEmployeeSalaryDetail.cityCompensatoryAllowanceMonthly?.toString() || '',
                overtimeAllowanceMonthly: dataEmployeeSalaryDetail.overtimeAllowanceMonthly?.toString() || '',
                telephoneAllowanceMonthly: dataEmployeeSalaryDetail.telephoneAllowanceMonthly?.toString() || '',
                fixedMedicalAllowanceMonthly: dataEmployeeSalaryDetail.fixedMedicalAllowanceMonthly?.toString() || '',
                projectAllowanceMonthly: dataEmployeeSalaryDetail.projectAllowanceMonthly?.toString() || '',
                foodAllowanceMonthly: dataEmployeeSalaryDetail.foodAllowanceMonthly?.toString() || '',
                holidayAllowanceMonthly: dataEmployeeSalaryDetail.holidayAllowanceMonthly?.toString() || '',
                entertainmentAllowanceMonthly: dataEmployeeSalaryDetail.entertainmentAllowanceMonthly?.toString() || '',
                foodCouponMonthly: dataEmployeeSalaryDetail.foodCouponMonthly?.toString() || '',
                researchAllowanceMonthly: dataEmployeeSalaryDetail.researchAllowanceMonthly?.toString() || '',
                booksAndPeriodicalsAllowanceMonthly: dataEmployeeSalaryDetail.booksAndPeriodicalsAllowanceMonthly?.toString() || '',
                fuelAllowanceMonthly: dataEmployeeSalaryDetail.fuelAllowanceMonthly?.toString() || '',
                driverAllowanceMonthly: dataEmployeeSalaryDetail.driverAllowanceMonthly?.toString() || '',
                leaveTravelAllowanceMonthly: dataEmployeeSalaryDetail.leaveTravelAllowanceMonthly?.toString() || '',
                vehicleMaintenanceAllowanceMonthly: dataEmployeeSalaryDetail.vehicleMaintenanceAllowanceMonthly?.toString() || '',
                telephoneAndInternetAllowanceMonthly: dataEmployeeSalaryDetail.telephoneAndInternetAllowanceMonthly?.toString() || '',
                shiftAllowanceMonthly: dataEmployeeSalaryDetail.shiftAllowanceMonthly?.toString() || '',
            }));
            
            setIsDataLoaded(true);
        }
    }, [dataEmployeeSalaryDetail]);

    useEffect(() => {
        if (!salaryComponent?.earning) return;
        const processAllowanceComponents = () => {
            if (dataBasicSalaryComponent) {
                setFormData(prev => ({
                    ...prev,
                    basicAmount: dataBasicSalaryComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "basic");
                const matchingComponent = components.find(
                    component => component.uuid === dataBasicSalaryComponent.salaryComponentEarningUuid
                );
                setSelectedBasicComponent(matchingComponent || null);
            }

            if (dataHouseRentAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    hraAmount: dataHouseRentAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "houseRentAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataHouseRentAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedHouseRentAllowanceComponent(matchingComponent || null);
            }

            if (dataDearnessAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    dearnessAllowanceAmount: dataDearnessAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "dearnessAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataDearnessAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedDearnessAllowanceComponent(matchingComponent || null);
            }

            if (dataConveyanceAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    conveyanceAllowanceAmount: dataConveyanceAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "conveyanceAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataConveyanceAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedConveyanceAllowanceComponent(matchingComponent || null);
            }

            if (dataChildrenEducationAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    childrenEducationAllowanceAmount: dataChildrenEducationAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "childrenEducationAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataChildrenEducationAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedChildrenEducationAllowanceComponent(matchingComponent || null);
            }

            if (dataHostelExpenditureAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    hostelExpenditureAllowanceAmount: dataHostelExpenditureAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "hostelExpenditureAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataHostelExpenditureAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedHostelExpenditureAllowanceComponent(matchingComponent || null);
            }

            if (dataTransportAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    transportAllowanceAmount: dataTransportAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "transportAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataTransportAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedTransportAllowanceComponent(matchingComponent || null);
            }

            if (dataHelperAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    helperAllowanceAmount: dataHelperAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "helperAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataHelperAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedHelperAllowanceComponent(matchingComponent || null);
            }

            if (dataTravellingAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    travellingAllowanceAmount: dataTravellingAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "travellingAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataTravellingAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedTravellingAllowanceComponent(matchingComponent || null);
            }

            if (dataUniformAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    uniformAllowanceAmount: dataUniformAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "uniformAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataUniformAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedUniformAllowanceComponent(matchingComponent || null);
            }

            if (dataDailyAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    dailyAllowanceAmount: dataDailyAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "dailyAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataDailyAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedDailyAllowanceComponent(matchingComponent || null);
            }

            if (dataCityCompensatoryAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    cityCompensatoryAllowanceAmount: dataCityCompensatoryAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "cityCompensatoryAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataCityCompensatoryAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedCityCompensatoryAllowanceComponent(matchingComponent || null);
            }

            if (dataOvertimeAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    overtimeAllowanceAmount: dataOvertimeAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "overtimeAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataOvertimeAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedOvertimeAllowanceComponent(matchingComponent || null);
            }

            if (dataTelephoneAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    telephoneAllowanceAmount: dataTelephoneAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "telephoneAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataTelephoneAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedTelephoneAllowanceComponent(matchingComponent || null);
            }

            if (dataFixedMedicalAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    fixedMedicalAllowanceAmount: dataFixedMedicalAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "fixedMedicalAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataFixedMedicalAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedFixedMedicalAllowanceComponent(matchingComponent || null);
            }

            if (dataProjectAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    projectAllowanceAmount: dataProjectAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "projectAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataProjectAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedProjectAllowanceComponent(matchingComponent || null);
            }

            if (dataFoodAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    foodAllowanceAmount: dataFoodAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "foodAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataFoodAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedFoodAllowanceComponent(matchingComponent || null);
            }

            if (dataHolidayAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    holidayAllowanceAmount: dataHolidayAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "holidayAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataHolidayAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedHolidayAllowanceComponent(matchingComponent || null);
            }

            if (dataEntertainmentAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    entertainmentAllowanceAmount: dataEntertainmentAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "entertainmentAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataEntertainmentAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedEntertainmentAllowanceComponent(matchingComponent || null);
            }

            if (dataFoodCouponComponent) {
                setFormData(prev => ({
                    ...prev,
                    foodCouponAmount: dataFoodCouponComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "foodCoupon");
                const matchingComponent = components.find(
                    component => component.uuid === dataFoodCouponComponent.salaryComponentEarningUuid
                );
                setSelectedFoodCouponComponent(matchingComponent || null);
            }

            if (dataResearchAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    researchAllowanceAmount: dataResearchAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "researchAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataResearchAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedResearchAllowanceComponent(matchingComponent || null);
            }

            if (dataBooksAndPeriodicalsAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    booksAndPeriodicalsAllowanceAmount: dataBooksAndPeriodicalsAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "booksAndPeriodicalsAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataBooksAndPeriodicalsAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedBooksAndPeriodicalsAllowanceComponent(matchingComponent || null);
            }

            if (dataFuelAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    fuelAllowanceAmount: dataFuelAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "fuelAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataFuelAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedFuelAllowanceComponent(matchingComponent || null);
            }

            if (dataDriverAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    driverAllowanceAmount: dataDriverAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "driverAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataDriverAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedDriverAllowanceComponent(matchingComponent || null);
            }

            if (dataLeaveTravelAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    leaveTravelAllowanceAmount: dataLeaveTravelAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "leaveTravelAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataLeaveTravelAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedLeaveTravelAllowanceComponent(matchingComponent || null);
            }

            if (dataVehicleMaintenanceAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    vehicleMaintenanceAllowanceAmount: dataVehicleMaintenanceAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "vehicleMaintenanceAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataVehicleMaintenanceAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedVehicleMaintenanceAllowanceComponent(matchingComponent || null);
            }

            if (dataTelephoneAndInternetAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    telephoneAndInternetAllowanceAmount: dataTelephoneAndInternetAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "telephoneAndInternetAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataTelephoneAndInternetAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedTelephoneAndInternetAllowanceComponent(matchingComponent || null);
            }

            if (dataShiftAllowanceComponent) {
                setFormData(prev => ({
                    ...prev,
                    shiftAllowanceAmount: dataShiftAllowanceComponent.amount?.toString() || '',
                }));
                const components = getComponentsByKeySalaryDetail(salaryComponent, "shiftAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataShiftAllowanceComponent.salaryComponentEarningUuid
                );
                setSelectedShiftAllowanceComponent(matchingComponent || null);
            }
        };

        processAllowanceComponents();
    }, [salaryComponent, dataBasicSalaryComponent, dataHouseRentAllowanceComponent, dataDearnessAllowanceComponent,
        dataConveyanceAllowanceComponent, dataChildrenEducationAllowanceComponent, dataHostelExpenditureAllowanceComponent,
        dataTransportAllowanceComponent, dataHelperAllowanceComponent, dataTravellingAllowanceComponent,
        dataUniformAllowanceComponent, dataDailyAllowanceComponent, dataCityCompensatoryAllowanceComponent,
        dataOvertimeAllowanceComponent, dataTelephoneAllowanceComponent, dataFixedMedicalAllowanceComponent,
        dataProjectAllowanceComponent, dataFoodAllowanceComponent, dataHolidayAllowanceComponent,
        dataEntertainmentAllowanceComponent, dataFoodCouponComponent, dataResearchAllowanceComponent,
        dataBooksAndPeriodicalsAllowanceComponent, dataFuelAllowanceComponent, dataDriverAllowanceComponent,
        dataLeaveTravelAllowanceComponent, dataVehicleMaintenanceAllowanceComponent, dataTelephoneAndInternetAllowanceComponent,
        dataShiftAllowanceComponent]);

    useEffect(() => {
        if (!salaryComponent?.earning) return;

        const activeCustomAllowances = getComponentsByKeySalaryDetail(salaryComponent, "customAllowance");
        const updatedCustomAllowances = {};
        activeCustomAllowances.forEach(component => {
            const existingData = dataCustomAllowanceSalaryComponent?.find(
                item => item.salaryComponentEarningUuid === component.uuid
            );
            updatedCustomAllowances[component.uuid] = existingData?.amount || component.amount || '';
        });
        setCustomAllowances(updatedCustomAllowances);

        const activeBonuses = getComponentsByKeySalaryDetail(salaryComponent, "bonus");
        const updatedBonuses = {};
        activeBonuses.forEach(component => {
            const existingBonusData = dataBonusComponent?.find(
                item => item.salaryComponentEarningUuid === component.uuid
            );
            if (existingBonusData) {
                updatedBonuses[component.uuid] = {
                    amount: existingBonusData.amount || '',
                    payoutDate: existingBonusData.payoutDate 
                        ? new Date(existingBonusData.payoutDate).toISOString().split('T')[0]
                        : ''
                };
            } else {
                updatedBonuses[component.uuid] = {
                    amount: component.amount || '',
                    payoutDate: ''
                };
            }
        });
        setBonuses(updatedBonuses);
        if (activeBonuses.length > 0) {
            setIncludeOneTimeEarnings(true);
        }

        const activeCommissions = getComponentsByKeySalaryDetail(salaryComponent, "commission");
        const updatedCommissions = {};
        activeCommissions.forEach(component => {
            const existingCommissionData = dataCommissionComponent?.find(
                item => item.salaryComponentEarningUuid === component.uuid
            );
            if (existingCommissionData) {
                updatedCommissions[component.uuid] = {
                    amount: existingCommissionData.amount || '',
                    payoutDate: existingCommissionData.payoutDate 
                        ? new Date(existingCommissionData.payoutDate).toISOString().split('T')[0]
                        : ''
                };
            } else {
                updatedCommissions[component.uuid] = {
                    amount: component.amount || '',
                    payoutDate: ''
                };
            }
        });
        setCommissions(updatedCommissions);

        const activeGiftCoupons = getComponentsByKeySalaryDetail(salaryComponent, "giftCoupon");
        const updatedGiftCoupons = {};
        activeGiftCoupons.forEach(component => {
            const existingGiftCouponData = dataGiftCouponsComponent?.find(
                item => item.salaryComponentEarningUuid === component.uuid
            );
            if (existingGiftCouponData) {
                updatedGiftCoupons[component.uuid] = {
                    amount: existingGiftCouponData.amount || '',
                    payoutDate: existingGiftCouponData.payoutDate 
                        ? new Date(existingGiftCouponData.payoutDate).toISOString().split('T')[0]
                        : ''
                };
            } else {
                updatedGiftCoupons[component.uuid] = {
                    amount: component.amount || '',
                    payoutDate: ''
                };
            }
        });
        setGiftCoupons(updatedGiftCoupons);

    }, [salaryComponent, dataCustomAllowanceSalaryComponent, dataBonusComponent, 
        dataCommissionComponent, dataGiftCouponsComponent]);

    useEffect(() => {
        let activeReimbursements = [];
        let activeFbpReimbursements = [];
        
        if (salaryComponent?.reimbursement) {
            activeReimbursements = salaryComponent.reimbursement.filter(
                item => item.markAsActive === true && !item.includeFlexibleBenefit
            );
            activeFbpReimbursements = salaryComponent.reimbursement.filter(
                item => item.markAsActive === true && item.includeFlexibleBenefit === true
            );
        }

        if (activeReimbursements.length > 0) {
            const updatedReimbursements = {};
            activeReimbursements.forEach(component => {
                const existingData = dataReimbursementComponent?.find(
                    item => item.salaryComponentReimbursementUuid === component.uuid
                );
                updatedReimbursements[component.uuid] = existingData?.amount || component.amount || '';
            });
            setReimbursements(prev => ({...prev, ...updatedReimbursements}));
        }

        if (activeFbpReimbursements.length > 0) {
            const initialFbpSelections = {};
            activeFbpReimbursements.forEach(component => {
                const existingData = dataReimbursementComponent?.find(
                    item => item.salaryComponentReimbursementUuid === component.uuid
                );
                
                initialFbpSelections[component.uuid] = existingData && existingData.isChecked === true;
                
                if (existingData) {
                    setReimbursements(prev => ({
                        ...prev,
                        [component.uuid]: existingData.amount || ''
                    }));
                }
            });
            setFbpSelections(initialFbpSelections);
        }
    }, [salaryComponent, dataReimbursementComponent]);

    useEffect(() => {
        const dataLoaded = dataEmployeeSalaryDetail && 
                          salaryComponent && 
                          formData.annualCTC !== '';
        if (dataLoaded && !isDataLoaded) {
            setIsDataLoaded(true);
        }
    }, [dataEmployeeSalaryDetail, salaryComponent, formData.annualCTC, isDataLoaded]);

    const handleSubmit = async () => {
        if (hasCalculationError) {
            return;
        }

        const payloadForBackend = {
            calculationMode: calculationMode,
            annualCTC: calculationMode === 'monthly' 
                ? parseFloat(calculations?.total?.annual) || 0 
                : parseFloat(formData.annualCTC) || 0,
            basicPercentage: parseFloat(formData.basicPercentage) || null,
            basicAmount: parseFloat(formData.basicAmount) || null,
            hraPercentage: parseFloat(formData.hraPercentage),
            hraAmount: parseFloat(formData.hraAmount) || null,
            dearnessAllowancePercentage: parseFloat(formData.dearnessAllowancePercentage),
            dearnessAllowanceAmount: parseFloat(formData.dearnessAllowanceAmount) || null,
            conveyanceAllowancePercentage: parseFloat(formData.conveyanceAllowancePercentage),
            conveyanceAllowanceAmount: parseFloat(formData.conveyanceAllowanceAmount) || null,
            childrenEducationAllowancePercentage: parseFloat(formData.childrenEducationAllowancePercentage),
            childrenEducationAllowanceAmount: parseFloat(formData.childrenEducationAllowanceAmount) || null,
            hostelExpenditureAllowancePercentage: parseFloat(formData.hostelExpenditureAllowancePercentage),
            hostelExpenditureAllowanceAmount: parseFloat(formData.hostelExpenditureAllowanceAmount) || null,
            transportAllowancePercentage: parseFloat(formData.transportAllowancePercentage),
            transportAllowanceAmount: parseFloat(formData.transportAllowanceAmount) || null,
            helperAllowancePercentage: parseFloat(formData.helperAllowancePercentage),
            helperAllowanceAmount: parseFloat(formData.helperAllowanceAmount) || null,
            travellingAllowancePercentage: parseFloat(formData.travellingAllowancePercentage),
            travellingAllowanceAmount: parseFloat(formData.travellingAllowanceAmount) || null,
            uniformAllowancePercentage: parseFloat(formData.uniformAllowancePercentage),
            uniformAllowanceAmount: parseFloat(formData.uniformAllowanceAmount) || null,
            dailyAllowancePercentage: parseFloat(formData.dailyAllowancePercentage),
            dailyAllowanceAmount: parseFloat(formData.dailyAllowanceAmount) || null,
            cityCompensatoryAllowancePercentage: parseFloat(formData.cityCompensatoryAllowancePercentage),
            cityCompensatoryAllowanceAmount: parseFloat(formData.cityCompensatoryAllowanceAmount) || null,
            overtimeAllowancePercentage: parseFloat(formData.overtimeAllowancePercentage),
            overtimeAllowanceAmount: parseFloat(formData.overtimeAllowanceAmount) || null,
            telephoneAllowancePercentage: parseFloat(formData.telephoneAllowancePercentage),
            telephoneAllowanceAmount: parseFloat(formData.telephoneAllowanceAmount) || null,
            fixedMedicalAllowancePercentage: parseFloat(formData.fixedMedicalAllowancePercentage),
            fixedMedicalAllowanceAmount: parseFloat(formData.fixedMedicalAllowanceAmount) || null,
            projectAllowancePercentage: parseFloat(formData.projectAllowancePercentage),
            projectAllowanceAmount: parseFloat(formData.projectAllowanceAmount) || null,
            foodAllowancePercentage: parseFloat(formData.foodAllowancePercentage),
            foodAllowanceAmount: parseFloat(formData.foodAllowanceAmount) || null,
            holidayAllowancePercentage: parseFloat(formData.holidayAllowancePercentage),
            holidayAllowanceAmount: parseFloat(formData.holidayAllowanceAmount) || null,
            entertainmentAllowancePercentage: parseFloat(formData.entertainmentAllowancePercentage),
            entertainmentAllowanceAmount: parseFloat(formData.entertainmentAllowanceAmount) || null,
            foodCouponPercentage: parseFloat(formData.foodCouponPercentage),
            foodCouponAmount: parseFloat(formData.foodCouponAmount) || null,
            researchAllowancePercentage: parseFloat(formData.researchAllowancePercentage),
            researchAllowanceAmount: parseFloat(formData.researchAllowanceAmount) || null,
            booksAndPeriodicalsAllowancePercentage: parseFloat(formData.booksAndPeriodicalsAllowancePercentage),
            booksAndPeriodicalsAllowanceAmount: parseFloat(formData.booksAndPeriodicalsAllowanceAmount) || null,
            fuelAllowancePercentage: parseFloat(formData.fuelAllowancePercentage),
            fuelAllowanceAmount: parseFloat(formData.fuelAllowanceAmount) || null,
            driverAllowancePercentage: parseFloat(formData.driverAllowancePercentage),
            driverAllowanceAmount: parseFloat(formData.driverAllowanceAmount) || null,
            leaveTravelAllowancePercentage: parseFloat(formData.leaveTravelAllowancePercentage),
            leaveTravelAllowanceAmount: parseFloat(formData.leaveTravelAllowanceAmount) || null,
            vehicleMaintenanceAllowancePercentage: parseFloat(formData.vehicleMaintenanceAllowancePercentage),
            vehicleMaintenanceAllowanceAmount: parseFloat(formData.vehicleMaintenanceAllowanceAmount) || null,
            telephoneAndInternetAllowancePercentage: parseFloat(formData.telephoneAndInternetAllowancePercentage),
            telephoneAndInternetAllowanceAmount: parseFloat(formData.telephoneAndInternetAllowanceAmount) || null,
            shiftAllowancePercentage: parseFloat(formData.shiftAllowancePercentage),
            shiftAllowanceAmount: parseFloat(formData.shiftAllowanceAmount) || null,
            selectedBasicComponent: selectedBasicComponent?.uuid || null,
            selectedHouseRentAllowanceComponent: selectedHouseRentAllowanceComponent?.uuid || null,
            selectedDearnessAllowanceComponent: selectedDearnessAllowanceComponent?.uuid || null,
            selectedConveyanceAllowanceComponent: selectedConveyanceAllowanceComponent?.uuid || null,
            selectedChildrenEducationAllowanceComponent: selectedChildrenEducationAllowanceComponent?.uuid || null,
            selectedHostelExpenditureAllowanceComponent: selectedHostelExpenditureAllowanceComponent?.uuid || null,
            selectedTransportAllowanceComponent: selectedTransportAllowanceComponent?.uuid || null,
            selectedHelperAllowanceComponent: selectedHelperAllowanceComponent?.uuid || null,
            selectedTravellingAllowanceComponent: selectedTravellingAllowanceComponent?.uuid || null,
            selectedUniformAllowanceComponent: selectedUniformAllowanceComponent?.uuid || null,
            selectedDailyAllowanceComponent: selectedDailyAllowanceComponent?.uuid || null,
            selectedCityCompensatoryAllowanceComponent: selectedCityCompensatoryAllowanceComponent?.uuid || null,
            selectedOvertimeAllowanceComponent: selectedOvertimeAllowanceComponent?.uuid || null,
            selectedTelephoneAllowanceComponent: selectedTelephoneAllowanceComponent?.uuid || null,
            selectedFixedMedicalAllowanceComponent: selectedFixedMedicalAllowanceComponent?.uuid || null,
            selectedProjectAllowanceComponent: selectedProjectAllowanceComponent?.uuid || null,
            selectedFoodAllowanceComponent: selectedFoodAllowanceComponent?.uuid || null,
            selectedHolidayAllowanceComponent: selectedHolidayAllowanceComponent?.uuid || null,
            selectedEntertainmentAllowanceComponent: selectedEntertainmentAllowanceComponent?.uuid || null,
            selectedFoodCouponComponent: selectedFoodCouponComponent?.uuid || null,
            selectedResearchAllowanceComponent: selectedResearchAllowanceComponent?.uuid || null,
            selectedBooksAndPeriodicalsAllowanceComponent: selectedBooksAndPeriodicalsAllowanceComponent?.uuid || null,
            selectedFuelAllowanceComponent: selectedFuelAllowanceComponent?.uuid || null,
            selectedDriverAllowanceComponent: selectedDriverAllowanceComponent?.uuid || null,
            selectedLeaveTravelAllowanceComponent: selectedLeaveTravelAllowanceComponent?.uuid || null,
            selectedVehicleMaintenanceAllowanceComponent: selectedVehicleMaintenanceAllowanceComponent?.uuid || null,
            selectedTelephoneAndInternetAllowanceComponent: selectedTelephoneAndInternetAllowanceComponent?.uuid || null,
            selectedShiftAllowanceComponent: selectedShiftAllowanceComponent?.uuid || null,
            basicMonthly: calculations.basic.monthly,
            basicAnnual: calculations.basic.annual,
            hraMonthly: calculations.hra.monthly,
            hraAnnual: calculations.hra.annual,
            dearnessAllowanceMonthly: calculations.dearnessAllowance.monthly,
            dearnessAllowanceAnnual: calculations.dearnessAllowance.annual,
            conveyanceAllowanceMonthly: calculations.conveyanceAllowance.monthly,
            conveyanceAllowanceAnnual: calculations.conveyanceAllowance.annual,
            childrenEducationAllowanceMonthly: calculations.childrenEducationAllowance.monthly,
            childrenEducationAllowanceAnnual: calculations.childrenEducationAllowance.annual,
            hostelExpenditureAllowanceMonthly: calculations.hostelExpenditureAllowance.monthly,
            hostelExpenditureAllowanceAnnual: calculations.hostelExpenditureAllowance.annual,
            transportAllowanceMonthly: calculations.transportAllowance.monthly,
            transportAllowanceAnnual: calculations.transportAllowance.annual,
            helperAllowanceMonthly: calculations.helperAllowance.monthly,
            helperAllowanceAnnual: calculations.helperAllowance.annual,
            travellingAllowanceMonthly: calculations.travellingAllowance.monthly,
            travellingAllowanceAnnual: calculations.travellingAllowance.annual,
            uniformAllowanceMonthly: calculations.uniformAllowance.monthly,
            uniformAllowanceAnnual: calculations.uniformAllowance.annual,
            dailyAllowanceMonthly: calculations.dailyAllowance.monthly,
            dailyAllowanceAnnual: calculations.dailyAllowance.annual,
            cityCompensatoryAllowanceMonthly: calculations.cityCompensatoryAllowance.monthly,
            cityCompensatoryAllowanceAnnual: calculations.cityCompensatoryAllowance.annual,
            overtimeAllowanceMonthly: calculations.overtimeAllowance.monthly,
            overtimeAllowanceAnnual: calculations.overtimeAllowance.annual,
            telephoneAllowanceMonthly: calculations.telephoneAllowance.monthly,
            telephoneAllowanceAnnual: calculations.telephoneAllowance.annual,
            fixedMedicalAllowanceMonthly: calculations.fixedMedicalAllowance.monthly,
            fixedMedicalAllowanceAnnual: calculations.fixedMedicalAllowance.annual,
            projectAllowanceMonthly: calculations.projectAllowance.monthly,
            projectAllowanceAnnual: calculations.projectAllowance.annual,
            foodAllowanceMonthly: calculations.foodAllowance.monthly,
            foodAllowanceAnnual: calculations.foodAllowance.annual,
            holidayAllowanceMonthly: calculations.holidayAllowance.monthly,
            holidayAllowanceAnnual: calculations.holidayAllowance.annual,
            entertainmentAllowanceMonthly: calculations.entertainmentAllowance.monthly,
            entertainmentAllowanceAnnual: calculations.entertainmentAllowance.annual,
            foodCouponMonthly: calculations.foodCoupon.monthly,
            foodCouponAnnual: calculations.foodCoupon.annual,
            researchAllowanceMonthly: calculations.researchAllowance.monthly,
            researchAllowanceAnnual: calculations.researchAllowance.annual,
            booksAndPeriodicalsAllowanceMonthly: calculations.booksAndPeriodicalsAllowance.monthly,
            booksAndPeriodicalsAllowanceAnnual: calculations.booksAndPeriodicalsAllowance.annual,
            fuelAllowanceMonthly: calculations.fuelAllowance.monthly,
            fuelAllowanceAnnual: calculations.fuelAllowance.annual,
            driverAllowanceMonthly: calculations.driverAllowance.monthly,
            driverAllowanceAnnual: calculations.driverAllowance.annual,
            leaveTravelAllowanceMonthly: calculations.leaveTravelAllowance.monthly,
            leaveTravelAllowanceAnnual: calculations.leaveTravelAllowance.annual,
            vehicleMaintenanceAllowanceMonthly: calculations.vehicleMaintenanceAllowance.monthly,
            vehicleMaintenanceAllowanceAnnual: calculations.vehicleMaintenanceAllowance.annual,
            telephoneAndInternetAllowanceMonthly: calculations.telephoneAndInternetAllowance.monthly,
            telephoneAndInternetAllowanceAnnual: calculations.telephoneAndInternetAllowance.annual,
            shiftAllowanceMonthly: calculations.shiftAllowance.monthly,
            shiftAllowanceAnnual: calculations.shiftAllowance.annual,
            fixedAllowanceMonthly: calculations.fixedAllowance.monthly,
            fixedAllowanceAnnual: calculations.fixedAllowance.annual,
            totalMonthly: calculations.total.monthly,
            totalAnnual: calculations.total.annual,
            customAllowances: customAllowances,
            bonuses: bonuses,
            commissions: commissions,
            giftCoupons: giftCoupons,
            reimbursements: reimbursements,
            fbpSelections: fbpSelections,
            fbpReimbursements: Object.keys(fbpSelections)
                .filter(uuid => fbpSelections[uuid])
                .reduce((acc, uuid) => {
                    acc[uuid] = reimbursements[uuid] || '';
                    return acc;
                }, {}),
            revisionType: formData?.revisionType,
            revisePercetage: formData?.revisePercetage,
            revisedSalaryEffectiveFrom: formData?.revisedSalaryEffectiveFrom,
        };

        const access_token = localStorage.getItem("accessToken");
        let response;
        if(isRevise){
            response = await updateSalaryDetailEmployee(payloadForBackend, access_token, uuid, isRevise);
        }else{
            response = await updateSalaryDetailEmployee(payloadForBackend, access_token, uuid);
        }
        if(response){ 
            const access_token = localStorage.getItem("accessToken");
            await getSalaryDetailEmployee(access_token, uuid, isRevise);
            toast(<CustomToast message={response} status={"success"} />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
        }
    };

    const formatCurrency = (value) => {
        if (!value || value === 0) return '0';
            const absoluteValue = Math.abs(value);
            return value < 0 ? `-${absoluteValue}` : absoluteValue;
        };
        const calculateDeficit = () => {
        const annualCTC = parseFloat(formData.annualCTC) || 0;
        const totalCalculatedAnnual = calculations?.total?.annual || 0;
        const deficitAnnual = totalCalculatedAnnual - annualCTC;
        const deficitMonthly = Math.round(deficitAnnual / 12);

        return {
            annual: deficitAnnual,
            monthly: deficitMonthly
        };
    };

    const deficit = calculateDeficit();

    const handleRevisionTypeChange = (type) => {
        setFormData({
            ...formData, 
            revisionType: type,
            revisePercetage: type === 'percentage' ? formData.revisePercetage : '',
            annualCTC: type === 'amount' ? formData.annualCTC : formData.annualCTC
        });
    };

    const calculateAnnualCTCFromComponents = () => {
        if (calculationMode === 'monthly') {
            return calculations?.total?.annual || 0;
        }
        return parseFloat(formData.annualCTC || 0);
    };

    return (
        <>
        <div className="w-full h-fit flex flex-col items-center justify-center pt-10">
            <div className="w-full flex items-center justify-start mb-10">
                <div className="flex items-center space-x-4 px-5">
                    <span className="text-lg font-medium">Calculation Mode:</span>
                    <label className="flex items-center">
                    <input
                        type="radio"
                        name="calculationMode"
                        value="annual"
                        checked={calculationMode === 'annual'}
                        onChange={(e) => setCalculationMode(e.target.value)}
                        className="mr-2"
                    />
                    Annual CTC Based
                    </label>
                    <label className="flex items-center">
                    <input
                        type="radio"
                        name="calculationMode"
                        value="monthly"
                        checked={calculationMode === 'monthly'}
                        onChange={(e) => setCalculationMode(e.target.value)}
                        className="mr-2"
                    />
                    Monthly Components Based
                    </label>
                </div>
            </div>
            <div className="w-full flex flex-col justify-center items-center rounded-lg p-5">
                {isRevise && (
                    <>
                        <h1 className='text-xl font-medium text-start mb-10 w-full'>Select the Salary Revision type<span className="text-red-td-400">*</span></h1>
                        <div className="w-full flex items-start justify-between mb-20">
                            <div className="space-y-10">
                                <div className="w-full flex items-start justify-between">
                                    <label className="flex items-center mb-2">
                                        <input
                                            type="radio"
                                            name="revisionType"
                                            value="percentage"
                                            checked={formData.revisionType === 'percentage'}
                                            onChange={(e) => handleRevisionTypeChange(e.target.value)}
                                            className="mr-2"
                                        />
                                        Revise CTC by percentage
                                    </label>
                                    {formData.revisionType == 'percentage' && (
                                        <div className="w-1/2">
                                            <ReuseableInput
                                                id="revisePercetage"
                                                name="revisePercetage"
                                                type="number"
                                                value={formData.revisePercetage}
                                                onChange={(e) => {
                                                    const percentage = parseFloat(e.target.value) || 0;
                                                    const currentCTC = parseFloat(formData?.annualCTC) || 0;
                                                    const newCTC = currentCTC * (1 + percentage / 100);
                                                    setFormData({
                                                        ...formData, 
                                                        revisePercetage: e.target.value,
                                                        resultCalculateAnnualCTC: newCTC
                                                    });
                                                }} 
                                                isFocusRing={false}
                                                isPercentage={true}
                                            />
                                        </div>
                                    )}
                                </div>
                                
                                <label className="flex items-center">
                                    <input
                                        type="radio" 
                                        name="revisionType"
                                        value="amount"
                                        checked={formData.revisionType === 'amount'}
                                        onChange={(e) => handleRevisionTypeChange(e.target.value)}
                                        className="mr-2"
                                    />
                                    Enter the new CTC amount below
                                </label>
                            </div>
                            <div className="w-1/3">
                                <ReuseableInput
                                    label={"Revised Salary effective from"}
                                    id="revisedSalaryEffectiveFrom"
                                    name="revisedSalaryEffectiveFrom"
                                    type="date"
                                    required={true}
                                    value={formData.revisedSalaryEffectiveFrom 
                                        ? formData.revisedSalaryEffectiveFrom.split("T")[0] 
                                        : ""}
                                    onChange={(e) =>
                                        setFormData({
                                        ...formData,
                                        revisedSalaryEffectiveFrom: e.target.value
                                        })
                                    }
                                    isFocusRing={false}
                                />
                            </div>
                        </div>
                    </>
                )}

                <div className="w-full flex items-center justify-start mb-10">
                    {formData.revisionType === 'percentage' ? (
                        <div className="w-full flex items-center px-5">
                            <p className="mr-30 text-lg">
                                Annual CTC<span className="text-red-td-400">*</span>
                            </p>
                            <div className="flex items-center justify-center">
                                <div className="flex items-center justify-center">
                                    <div className="w-fit px-5 py-2 bg-gray-td-50 focus:ring-0 outline-none text-xl rounded-l-md border-y-2 border-l-2">$</div>
                                    <input
                                        type="text"
                                        placeholder="0"
                                        value={calculationMode === 'annual' ? formData.annualCTC : calculations?.total?.annual || 0}
                                        onChange={(e) => calculationMode === 'annual' && setFormData({...formData, annualCTC: e.target.value})}
                                        disabled={calculationMode === 'monthly'}
                                        className={`w-full px-4 py-2 focus:ring-0 outline-none text-lg border-y-2 ${
                                            calculationMode === 'monthly' 
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                                                : 'bg-transparent'
                                        }`}
                                    />
                                    <div className="w-50 text-center px-4 py-2.5 bg-gray-td-50 focus:ring-0 outline-none text-base rounded-r-md border-y-2 border-r-2 capitalize">per year</div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full flex items-center px-5">
                            <p className='mr-[30%] text-lg'>Annual CTC<span className="text-red-td-400">*</span></p>
                            <div className="flex items-center justify-center">
                                <div className="flex items-center justify-center">
                                    <div className="w-fit px-5 py-2 bg-gray-td-50 focus:ring-0 outline-none text-xl rounded-l-md border-y-2 border-l-2">
                                        $
                                    </div>
                                    <input 
                                        type="text" 
                                        placeholder="0" 
                                        value={calculationMode === 'annual' ? formData.annualCTC : calculations?.total?.annual || 0}
                                        onChange={(e) => calculationMode === 'annual' && setFormData({...formData, annualCTC: e.target.value})}
                                        disabled={calculationMode === 'monthly'}
                                        className={`w-full px-4 py-2 focus:ring-0 outline-none text-lg border-y-2 ${
                                            calculationMode === 'monthly' 
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                                                : 'bg-transparent'
                                        }`}
                                    />
                                    <div className="w-[50%] text-center px-4 py-2.5 bg-gray-td-50 focus:ring-0 outline-none text-base rounded-r-md border-y-2 border-r-2 capitalize">
                                        <p>per year</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="relative overflow-x-auto w-full">
                    <table className="w-full text-sm text-left rtl:text-right text-gray-500">
                        <thead className="text-base text-blue-td-500 font-light uppercase border-b-2">
                                <tr className=''>
                                    <th scope="col" className="px-6 py-3 w-[26%]">Salary Components</th>
                                    <th scope="col" className="px-6 py-3">Calculation Type</th>
                                    <th scope="col" className="px-6 py-3">Monthly Amount</th>
                                    <th scope="col" className="px-6 py-3">Annual Amount</th>
                                </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td colSpan={2} className="py-5 text-lg font-medium text-black px-6">
                                    <div className="flex items-center justify-start w-full space-x-10">
                                        <span className='font-normal text-base'>Include One Time Earnings in this salary structure</span>
                                        
                                        <button
                                            type="button"
                                            onClick={() => setIncludeOneTimeEarnings(!includeOneTimeEarnings)}
                                            className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors duration-300 ease-in-out ${
                                                includeOneTimeEarnings 
                                                ? 'bg-blue-600' 
                                                : 'bg-gray-300'
                                            }`}
                                        >
                                        <span
                                            className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-sm transition-transform duration-300 ease-in-out ${
                                            includeOneTimeEarnings 
                                                ? 'translate-x-6' 
                                                : 'translate-x-1'
                                            }`}
                                        />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                            {includeOneTimeEarnings && (
                                <OneTimeEarningsRows 
                                salaryComponent={salaryComponent}
                                bonuses={bonuses}
                                setBonuses={setBonuses}
                                commissions={commissions}
                                setCommissions={setCommissions}
                                giftCoupons={giftCoupons}
                                setGiftCoupons={setGiftCoupons}
                                calculations={calculations}
                                />
                            )}

                            <tr className="">
                                <td className="py-5 text-lg font-medium text-black px-6">Earnings</td>
                                <td></td>
                                <td></td>
                                <td></td>
                            </tr>
                            
                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedBasicComponent}
                                setSelectedComponent={setSelectedBasicComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="basic"
                                formFieldPrefix="basic"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedHouseRentAllowanceComponent}
                                setSelectedComponent={setSelectedHouseRentAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="houseRentAllowance"
                                formFieldPrefix="hra"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedDearnessAllowanceComponent}
                                setSelectedComponent={setSelectedDearnessAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="dearnessAllowance"
                                formFieldPrefix="dearnessAllowance"
                                calculationMode={calculationMode}
                            />
                            
                            
                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedConveyanceAllowanceComponent}
                                setSelectedComponent={setSelectedConveyanceAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="conveyanceAllowance"
                                formFieldPrefix="conveyanceAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedChildrenEducationAllowanceComponent}
                                setSelectedComponent={setSelectedChildrenEducationAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="childrenEducationAllowance"
                                formFieldPrefix="childrenEducationAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedHostelExpenditureAllowanceComponent}
                                setSelectedComponent={setSelectedHostelExpenditureAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="hostelExpenditureAllowance"
                                formFieldPrefix="hostelExpenditureAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedTransportAllowanceComponent}
                                setSelectedComponent={setSelectedTransportAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="transportAllowance"
                                formFieldPrefix="transportAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedHelperAllowanceComponent}
                                setSelectedComponent={setSelectedHelperAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="helperAllowance"
                                formFieldPrefix="helperAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedTravellingAllowanceComponent}
                                setSelectedComponent={setSelectedTravellingAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="travellingAllowance"
                                formFieldPrefix="travellingAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedUniformAllowanceComponent}
                                setSelectedComponent={setSelectedUniformAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="uniformAllowance"
                                formFieldPrefix="uniformAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedDailyAllowanceComponent}
                                setSelectedComponent={setSelectedDailyAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="dailyAllowance"
                                formFieldPrefix="dailyAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedCityCompensatoryAllowanceComponent}
                                setSelectedComponent={setSelectedCityCompensatoryAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="cityCompensatoryAllowance"
                                formFieldPrefix="cityCompensatoryAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedOvertimeAllowanceComponent}
                                setSelectedComponent={setSelectedOvertimeAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="overtimeAllowance"
                                formFieldPrefix="overtimeAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedTelephoneAllowanceComponent}
                                setSelectedComponent={setSelectedTelephoneAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="telephoneAllowance"
                                formFieldPrefix="telephoneAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedFixedMedicalAllowanceComponent}
                                setSelectedComponent={setSelectedFixedMedicalAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="fixedMedicalAllowance"
                                formFieldPrefix="fixedMedicalAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedTransportAllowanceComponent}
                                setSelectedComponent={setSelectedProjectAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="projectAllowance"
                                formFieldPrefix="projectAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedFoodAllowanceComponent}
                                setSelectedComponent={setSelectedFoodAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="foodAllowance"
                                formFieldPrefix="foodAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedHolidayAllowanceComponent}
                                setSelectedComponent={setSelectedHolidayAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="holidayAllowance"
                                formFieldPrefix="holidayAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedEntertainmentAllowanceComponent}
                                setSelectedComponent={setSelectedEntertainmentAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="entertainmentAllowance"
                                formFieldPrefix="entertainmentAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedFoodCouponComponent}
                                setSelectedComponent={setSelectedFoodCouponComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="foodCoupon"
                                formFieldPrefix="foodCoupon"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedResearchAllowanceComponent}
                                setSelectedComponent={setSelectedResearchAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="researchAllowance"
                                formFieldPrefix="researchAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedBooksAndPeriodicalsAllowanceComponent}
                                setSelectedComponent={setSelectedBooksAndPeriodicalsAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="booksAndPeriodicalsAllowance"
                                formFieldPrefix="booksAndPeriodicalsAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedFuelAllowanceComponent}
                                setSelectedComponent={setSelectedFuelAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="fuelAllowance"
                                formFieldPrefix="fuelAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedDriverAllowanceComponent}
                                setSelectedComponent={setSelectedDriverAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="driverAllowance"
                                formFieldPrefix="driverAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedLeaveTravelAllowanceComponent}
                                setSelectedComponent={setSelectedLeaveTravelAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="leaveTravelAllowance"
                                formFieldPrefix="leaveTravelAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedVehicleMaintenanceAllowanceComponent}
                                setSelectedComponent={setSelectedVehicleMaintenanceAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="vehicleMaintenanceAllowance"
                                formFieldPrefix="vehicleMaintenanceAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedTelephoneAndInternetAllowanceComponent}
                                setSelectedComponent={setSelectedTelephoneAndInternetAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="telephoneAndInternetAllowance"
                                formFieldPrefix="telephoneAndInternetAllowance"
                                calculationMode={calculationMode}
                            />

                            <EarningRow
                                salaryComponent={salaryComponent}
                                selectedComponent={selectedShiftAllowanceComponent}
                                setSelectedComponent={setSelectedShiftAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                                componentKey="shiftAllowance"
                                formFieldPrefix="shiftAllowance"
                                calculationMode={calculationMode}
                            />
                            
                            <CustomAllowanceRows 
                                salaryComponent={salaryComponent}
                                customAllowances={customAllowances}
                                setCustomAllowances={setCustomAllowances}
                                basicAmount={calculations.basic.monthly}
                            />

                            {/* Conditional Fixed Allowance row */}
                            {calculationMode === 'annual' && (
                                <tr className="">
                                    <td className="px-6 py-2 flex flex-col">
                                    <div className="flex items-center justify-start space-x-2">
                                        <p className='text-right text-xl text-black font-normal'>Fixed Allowance</p>
                                        <Info size={20} />
                                    </div>
                                    <span className='text-xs text-light'>Monthly CTC - Sum of all other components</span>
                                    </td>
                                    <td className="px-6 py-2 text-left text-lg text-black capitalize font-normal">Fixed amount</td>
                                    <td className="text-right text-xl text-black font-medium pe-10">
                                    {calculations.fixedAllowance.monthly}
                                    </td>
                                    <td className="text-right text-xl text-black font-medium pe-10">
                                    {calculations.fixedAllowance.annual}
                                    </td>
                                </tr>
                            )}

                            <ReimbursementRows 
                                salaryComponent={salaryComponent}
                                reimbursements={reimbursements}
                                setReimbursements={setReimbursements}
                            />

                            <ReimbursementFbpRows 
                                salaryComponent={salaryComponent}
                                reimbursements={reimbursements}
                                setReimbursements={setReimbursements}
                                fbpSelections={fbpSelections}
                                setFbpSelections={setFbpSelections}
                                dataReimbursementComponent={dataReimbursementComponent}
                            />

                            <BenefitRows
                                statutoryComponentSpk={statutoryComponentSpk}
                                benefits={benefits}
                                setBenefits={setBenefits}
                                basicAmount={calculations?.basic?.monthly || 0}
                                dataEmployeePersonalDetail={dataEmployeePersonalDetail}
                            />

                            <tr className="h-5">
                                <td></td>
                            </tr>

                            {hasCalculationError && (
                                <tr>
                                    <td colSpan={4} className="px-6 h-full py-4">
                                        <div className="rounded-lg flex items-center justify-between border overflow-hidden">
                                            <div className="flex items-start justify-between">
                                                <div className="py-4 flex items-center justify-center w-12 bg-red-td-50">
                                                    <Info size={20} className='text-red-td-500' />
                                                </div>
                                                <div className="h-full flex flex-col items-start justify-center py-2 ps-4">
                                                    <h1 className='font-normal text-black text-sm'>System Calculated Components' Total</h1>
                                                    <p className='text-xs text-gray-td-400'>
                                                        Amount must be greater than zero. Adjust the CTC or any of the component's amount.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex w-[22%] text-red-td-500 items-center justify-between pe-4">
                                                <p className="text-center font-bold text-lg">
                                                    {(calculations?.totalCostToCompany?.monthly || 0).toLocaleString()}
                                                </p>
                                                <p className="text-center font-bold text-lg">
                                                    {(calculations?.totalCostToCompany?.annual || 0).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}

                            <tr>
                                <td colSpan={4} className="px-6 py-4">
                                    <div className="bg-blue-td-50 rounded-lg p-4 flex items-center justify-between">
                                        <div className="flex items-start justify-between">
                                            <h4 className="text-xl font-semibold text-black">
                                                Cost to Company
                                            </h4>
                                        </div>
                                        <div className="flex w-[21%] text-black items-center justify-between">
                                            <p className="text-center font-bold text-lg">
                                                {(calculations?.totalCostToCompany?.monthly || 0).toLocaleString()}
                                            </p>
                                            <p className="text-center font-bold text-lg">
                                                {(calculations?.totalCostToCompany?.annual || 0).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div className="w-full px-10">
                <div className="pt-5 border-t w-full flex items-center justify-start space-x-3 pb-10">
                    <ButtonReusable 
                        title={"Save and Continue"} 
                        action={handleSubmit} 
                        disabled={hasCalculationError}
                    />
                    <ButtonReusable title={"Cancel"} action={cancel} isBLue={false} />
                </div>
            </div>
        </div>
        </>
    );
}

export default SalaryDetails;