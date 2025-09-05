import React, { useState, useEffect } from 'react';
import ButtonReusable from '../buttonReusable';
import employeeStoreManagements from '../../../store/tdPayroll/employee';
import { useParams } from 'react-router-dom';
import { toast } from "react-toastify";
import salaryComponentStoreManagements from '../../../store/tdPayroll/setting/salaryComponent';
import BasicRow from './salaryDetail/basicRow';
import CustomAllowanceRows from './salaryDetail/customAllowanceRows';
import BonusRows from './salaryDetail/bonusRows';
import ReimbursementRows from './salaryDetail/reimbursementRows';
import BenefitRows from './salaryDetail/benefitRows';
import statutoryComponentStoreManagements from '../../../store/tdPayroll/setting/statutoryComponent';
import HouseRentAllowanceRow from './salaryDetail/houseRentAllowanceRow';

function SalaryDetails({cancel, uuid}) {
    const { updateSalaryDetailEmployee, getSalaryDetailEmployee, dataEmployeeSalaryDetail, dataBasicSalaryComponent, dataCustomAllowanceSalaryComponent, dataBonusComponent, dataReimbursementComponent, dataHouseRentAllowanceComponent } = employeeStoreManagements();
    const { fetchAllSalaryComponent , salaryComponent } = salaryComponentStoreManagements();
    const { fetchStatutoryComponent, statutoryComponentSpk } = statutoryComponentStoreManagements();
    const [calculations, setCalculations] = useState({
        basic: { monthly: 0, annual: 0 },
        hra: { monthly: 0, annual: 0 },
        conveyance: { monthly: 0, annual: 0 },
        fixedAllowance: { monthly: 0, annual: 0 },
        total: { monthly: 0, annual: 0 }
    });
    const [selectedBasicComponent, setSelectedBasicComponent] = useState(null);
    const [selectHouseRentAllowanceComponent, setSelectHouseRentAllowanceComponent] = useState(null);
    const [customAllowances, setCustomAllowances] = useState({});
    const [bonuses, setBonuses] = useState({});
    const [formData, setFormData] = useState({
        annualCTC: '',
        basicPercentage: '50',
        basicAmount: '',
        hraPercentage: '50',
        hraAmount: '',
        conveyanceAmount: '',
    });
    const [reimbursements, setReimbursements] = useState({});
    const [hasCalculationError, setHasCalculationError] = useState(false);
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [errorShown, setErrorShown] = useState(false);
    const [benefits, setBenefits] = useState({});

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        fetchAllSalaryComponent(access_token);
    }, [uuid]);

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        fetchStatutoryComponent(access_token, "spk");
    }, [uuid]);

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        getSalaryDetailEmployee(access_token, uuid);
    }, [uuid]);

    useEffect(() => {
        if (dataEmployeeSalaryDetail) {
            setFormData(prevFormData => ({
                ...prevFormData,
                annualCTC: dataEmployeeSalaryDetail.annualCTC?.toString() || '',
                basicPercentage: dataEmployeeSalaryDetail.basicPercentage?.toString() || '50',
                hraPercentage: dataEmployeeSalaryDetail.hraPercentage?.toString() || '50',
                conveyanceAmount: dataEmployeeSalaryDetail.conveyanceAmount?.toString() || '',
            }));
        }
    }, [dataEmployeeSalaryDetail, uuid]);

    useEffect(() => {
        if (dataHouseRentAllowanceComponent) {
            setFormData(prevFormData => ({
                ...prevFormData,
                hraAmount: dataHouseRentAllowanceComponent.amount?.toString() || '',
            }));
            if (salaryComponent?.earning?.[3]?.houseRentAllowance) {
                const hraComponents = salaryComponent.earning[3].houseRentAllowance.filter(item => item.isActive);
                const matchingComponent = hraComponents.find(
                    component => component.uuid === dataHouseRentAllowanceComponent.salaryComponentEarningUuid
                );  
                setSelectHouseRentAllowanceComponent(matchingComponent || null);
            }
        }
    }, [dataHouseRentAllowanceComponent, salaryComponent, uuid]);

    useEffect(() => {
        if (dataBasicSalaryComponent) {
            setFormData(prevFormData => ({
                ...prevFormData,
                basicAmount: dataBasicSalaryComponent.amount?.toString() || '',
            }));
            if (salaryComponent?.earning?.[0]?.basic) {
                const basicComponents = salaryComponent.earning[0].basic.filter(item => item.isActive);
                const matchingComponent = basicComponents.find(
                    component => component.uuid === dataBasicSalaryComponent.salaryComponentEarningUuid
                );
                setSelectedBasicComponent(matchingComponent || null);
            }
        }
    }, [dataBasicSalaryComponent, salaryComponent, uuid]);

    useEffect(() => {
        if (salaryComponent?.earning?.[1]?.customAllowance) {
            const activeCustomAllowances = salaryComponent.earning[1].customAllowance.filter(item => item.isActive);
            const updatedCustomAllowances = {};
            
            activeCustomAllowances.forEach(component => {
                const existingData = dataCustomAllowanceSalaryComponent?.find(
                    item => item.salaryComponentEarningUuid === component.uuid
                );
                
                updatedCustomAllowances[component.uuid] = existingData?.amount || component.amount || '';
            });
            setCustomAllowances(updatedCustomAllowances);
        }
    }, [salaryComponent, dataCustomAllowanceSalaryComponent, uuid]);

    useEffect(() => {
        if (salaryComponent?.earning?.[2]?.bonus) {
            const activeBonuses = salaryComponent.earning[2].bonus.filter(item => item.isActive);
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
        }
    }, [salaryComponent, dataBonusComponent, uuid]); 

    useEffect(() => {
        let activeReimbursements = [];

        if (salaryComponent?.earning?.[3]?.reimbursement) {
            activeReimbursements = salaryComponent.earning[3].reimbursement.filter(
                item => item.isActive
            );
        } else if (salaryComponent?.reimbursement) {
            activeReimbursements = salaryComponent.reimbursement.filter(
                item => item.markAsActive || item.isActive
            );
        }

        if (activeReimbursements.length > 0) {
            const updatedReimbursements = {};
            activeReimbursements.forEach(component => {
                const existingData = dataReimbursementComponent?.find(
                    item => item.salaryComponentReimbursementUuid === component.uuid
                );

                updatedReimbursements[component.uuid] =
                    existingData?.amount || component.amount || '';
            });
            setReimbursements(updatedReimbursements);
        }
    }, [salaryComponent, dataReimbursementComponent, uuid]);    

    useEffect(() => {
        const dataLoaded = dataEmployeeSalaryDetail && 
                          salaryComponent && 
                          formData.annualCTC !== '';
        if (dataLoaded && !isDataLoaded) {
            setIsDataLoaded(true);
        }
    }, [dataEmployeeSalaryDetail, salaryComponent, formData.annualCTC, isDataLoaded, uuid]);

    useEffect(() => {
        const ctc = parseFloat(formData.annualCTC) || 0;
        let totalBonusAmount = 0;
        if (salaryComponent?.earning?.[2]?.bonus) {
            const activeBonuses = salaryComponent.earning[2].bonus.filter(item => item.isActive);
            totalBonusAmount = activeBonuses.reduce((total, component) => {
                const bonusData = bonuses[component.uuid];
                const amount = parseFloat(bonusData?.amount || 0);
                return total + amount;
            }, 0);
        }
        const fixedCTC = ctc - totalBonusAmount;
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
        const basicMonthly = basicAnnual / 12;
        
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
        const hraMonthly = hraAnnual / 12;
        const conveyance = parseFloat(formData.conveyanceAmount) || 0;
        const conveyanceAnnual = conveyance * 12;
        
        let customAllowancesTotal = 0;
        if (salaryComponent?.earning?.[1]?.customAllowance) {
            const activeCustomAllowances = salaryComponent.earning[1].customAllowance.filter(item => item.isActive);
            customAllowancesTotal = activeCustomAllowances.reduce((total, component) => {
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
        }
        let totalReimbursementsAnnual = 0;
        let activeReimbursements = [];
        if (salaryComponent?.earning?.[3]?.reimbursement) {
            activeReimbursements = salaryComponent.earning[3].reimbursement.filter(item => item.isActive);
        } else if (salaryComponent?.reimbursement) {
            activeReimbursements = salaryComponent.reimbursement.filter(item => item.markAsActive || item.isActive);
        }
        
        totalReimbursementsAnnual = activeReimbursements.reduce((total, component) => {
            const inputValue = reimbursements[component.uuid] || 0;
            const value = parseFloat(inputValue) || 0;
            return total + (value * 12);
        }, 0);
        
        let totalEmployerBenefitsAnnual = 0;
        let totalEmployeeDeductionsAnnual = 0;  
        if (statutoryComponentSpk && statutoryComponentSpk.isEnable && basicMonthly > 0) {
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
        }
        
        const fixedAllowanceAnnual = Math.max(0, fixedCTC - basicAnnual - hraAnnual - conveyanceAnnual - customAllowancesTotal - totalReimbursementsAnnual);
        const fixedAllowanceMonthly = fixedAllowanceAnnual / 12;
        const grossSalaryAnnual = basicAnnual + hraAnnual + conveyanceAnnual + customAllowancesTotal + totalReimbursementsAnnual + fixedAllowanceAnnual;
        const grossSalaryMonthly = grossSalaryAnnual / 12;
        const netSalaryAnnual = grossSalaryAnnual - totalEmployeeDeductionsAnnual;
        const netSalaryMonthly = netSalaryAnnual / 12;
        const ctcCalculated = grossSalaryAnnual + totalBonusAmount;
        const totalCostToCompanyAnnual = ctcCalculated + totalEmployerBenefitsAnnual;
        const totalCostToCompanyMonthly = totalCostToCompanyAnnual / 12;
        const newCalculations = {
            basic: { monthly: Math.round(basicMonthly), annual: Math.round(basicAnnual) },
            hra: { monthly: Math.round(hraMonthly), annual: Math.round(hraAnnual) },
            conveyance: { monthly: conveyance, annual: conveyanceAnnual },
            fixedAllowance: { monthly: Math.round(fixedAllowanceMonthly), annual: Math.round(fixedAllowanceAnnual) },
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
            totalBonusAmount: totalBonusAmount,
            totalEmployerBenefitsAnnual: totalEmployerBenefitsAnnual,
            totalEmployeeDeductionsAnnual: totalEmployeeDeductionsAnnual,
            fixedCTC: fixedCTC
        };

        setCalculations(newCalculations);
        const hasError = ctc > 0 && Math.abs(ctcCalculated - ctc) > 1;
        setHasCalculationError(hasError);
        
        if (hasError && isDataLoaded && !errorShown) {
            toast.error(`Total calculated CTC ($${Math.round(ctcCalculated)}) does not match Annual CTC ($${ctc}). Please adjust the salary components.`, {
                autoClose: 4000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            });
            setErrorShown(true);
        }
        if (!hasError && errorShown) {
            setErrorShown(false);
        }
        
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
        salaryComponent, 
        isDataLoaded, 
        errorShown,
        uuid
    ]);

    const handleSubmit = async () => {
        if (hasCalculationError) {
            toast.error('Please fix calculation errors before saving.', {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            });
            return;
        }

        const payloadForBackend = {
            annualCTC: parseFloat(formData.annualCTC),
            basicPercentage: parseFloat(formData.basicPercentage) || null,
            basicAmount: parseFloat(formData.basicAmount) || null,
            hraPercentage: parseFloat(formData.hraPercentage),
            hraAmount: parseFloat(formData.hraAmount) || null,
            conveyanceAmount: parseFloat(formData.conveyanceAmount),
            selectedBasicComponent: selectedBasicComponent?.uuid || null,
            selectedHouseRentAllowanceComponent: selectHouseRentAllowanceComponent?.uuid || null,
            basicMonthly: calculations.basic.monthly,
            basicAnnual: calculations.basic.annual,
            hraMonthly: calculations.hra.monthly,
            hraAnnual: calculations.hra.annual,
            conveyanceAnnual: calculations.conveyance.annual,
            fixedAllowanceMonthly: calculations.fixedAllowance.monthly,
            fixedAllowanceAnnual: calculations.fixedAllowance.annual,
            totalMonthly: calculations.total.monthly,
            totalAnnual: calculations.total.annual,
            customAllowances: customAllowances,
            bonuses: bonuses,
            reimbursements: reimbursements
        };

        const access_token = localStorage.getItem("accessToken");
        const response = await updateSalaryDetailEmployee(payloadForBackend, access_token, uuid);
        if(response){ 
            const access_token = localStorage.getItem("accessToken");
            await getSalaryDetailEmployee(access_token, uuid);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
        }
    };

    return (
        <>
        <div className="w-[80%] h-fit flex flex-col items-center justify-center pt-10 space-y-10">
            <div className="w-full flex flex-col justify-center items-center border-2 shadow-lg rounded-lg p-5">
                <div className="w-full flex items-center justify-start">
                    <div className="w-[70%] flex items-center justify-between">
                        <label htmlFor="">Annual CTC<span className="text-blue-500">*</span></label>
                        <div className="flex items-center justify-center">
                            <div className="flex items-center justify-center">
                                <div className="w-fit px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-l-md border-y-2 border-l-2">
                                    $
                                </div>
                                <input 
                                    type="text" 
                                    placeholder="0" 
                                    value={formData.annualCTC}
                                    onChange={(e) => setFormData({...formData, annualCTC: e.target.value})}
                                    className="w-1/2 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-r-md border-2" 
                                />
                            </div>
                            <p className="ml-2">per year</p>
                        </div>
                    </div>
                </div>
                
                <div className="relative overflow-x-auto w-full">
                    <table className="w-full text-sm text-left rtl:text-right text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase border-b-2">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Salary Components</th>
                                    <th scope="col" className="px-6 py-3">Calculation Type</th>
                                    <th scope="col" className="px-6 py-3">Monthly Amount</th>
                                    <th scope="col" className="px-6 py-3">Annual Amount</th>
                                </tr>
                        </thead>
                        <tbody>
                            <BonusRows 
                                salaryComponent={salaryComponent}
                                bonuses={bonuses}
                                setBonuses={setBonuses}
                                calculations={calculations}
                            />

                            <tr className="">
                                <td className="py-5 text-lg font-medium text-black">Earnings</td>
                                <td></td>
                                <td></td>
                                <td></td>
                            </tr>
                            
                            <BasicRow 
                                salaryComponent={salaryComponent}
                                selectedBasicComponent={selectedBasicComponent}
                                setSelectedBasicComponent={setSelectedBasicComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                            />

                            <HouseRentAllowanceRow 
                                salaryComponent={salaryComponent}
                                selectHouseRentAllowanceComponent={selectHouseRentAllowanceComponent}
                                setSelectHouseRentAllowanceComponent={setSelectHouseRentAllowanceComponent}
                                formData={formData}
                                setFormData={setFormData}
                                calculations={calculations}
                            />
                            
                            <tr className="">
                                <td className="px-6 py-2">Conveyance Allowance</td>
                                <td className="px-6 py-2">Fixed amount</td>
                                <td className="px-6 py-2">
                                    <div className="flex items-center justify-center">
                                        <span className="mr-1">$</span>
                                        <input 
                                            type="text" 
                                            placeholder="0" 
                                            value={formData.conveyanceAmount}
                                            onChange={(e) => setFormData({...formData, conveyanceAmount: e.target.value})}
                                            className="w-20 px-2 py-1 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
                                        />
                                    </div>
                                </td>
                                <td className="px-6 py-2 text-center font-medium">${calculations.conveyance.annual}</td>
                            </tr>
                            
                            <CustomAllowanceRows 
                                salaryComponent={salaryComponent}
                                customAllowances={customAllowances}
                                setCustomAllowances={setCustomAllowances}
                                basicAmount={calculations.basic.monthly}
                            />

                            <tr className="">
                                <td className="px-6 py-2 flex flex-col">
                                    <p className='text-base'>Fixed Allowance</p>
                                    <span className='text-xs text-light'>Monthly CTC - Sum of all other components</span>
                                </td>
                                <td className="px-6 py-2">Auto calculated</td>
                                <td className="px-6 py-2 text-center font-medium">${calculations.fixedAllowance.monthly}</td>
                                <td className="px-6 py-2 text-center font-medium">${calculations.fixedAllowance.annual}</td>
                            </tr>

                            <ReimbursementRows 
                                salaryComponent={salaryComponent}
                                reimbursements={reimbursements}
                                setReimbursements={setReimbursements}
                            />

                            <BenefitRows 
                                statutoryComponentSpk={statutoryComponentSpk}
                                benefits={benefits}
                                setBenefits={setBenefits}
                                basicAmount={formData.annualCTC}
                            />

                            <tr className="bg-[#F5F8FE] h-12 border-t-2">
                                <td className="px-6 py-2 font-semibold text-black">Cost to Company</td>
                                <td className="px-6 py-2"></td>
                                <td className="px-6 py-2 text-center font-bold text-lg">${calculations.total.monthly}</td>
                                <td className="px-6 py-2 text-center font-bold text-lg">${calculations.total.annual}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                {/* Show error message banner if there's a calculation error */}
                {hasCalculationError && (
                    <div className="w-full bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
                        <div className="flex items-center">
                            <div className="text-red-600 text-sm">
                                <strong>Calculation Error:</strong> The total calculated amount (${Math.round(calculations.total.annual)}) does not match the Annual CTC (${formData.annualCTC}). 
                                Please adjust the salary components to match the CTC.
                            </div>
                        </div>
                    </div>
                )}
                
            </div>
            
            <div className="pt-5 border-t w-full flex items-center justify-start space-x-3 pb-10">
                <ButtonReusable 
                    title={"Save"} 
                    action={handleSubmit} 
                    disabled={hasCalculationError}
                />
                <ButtonReusable title={"Cancel"} action={cancel} isBLue={false} />
            </div>
        </div>
        </>
    );
}

export default SalaryDetails;