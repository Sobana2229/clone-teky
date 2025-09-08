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

function SalaryDetails({cancel, uuid}) {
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
        dataCommissionComponent 
    } = employeeStoreManagements();
    const { fetchAllSalaryComponent , salaryComponent } = salaryComponentStoreManagements();
    const { fetchStatutoryComponent, statutoryComponentSpk } = statutoryComponentStoreManagements();
    const [selectedBasicComponent, setSelectedBasicComponent] = useState(null);
    const [selectedHouseRentAllowanceComponent, setSelectedHouseRentAllowanceComponent] = useState(null);
    const [selectedDearnessAllowanceComponent, setSelectedDearnessAllowanceComponent] = useState(null);
    const [selectedConveyanceAllowanceComponent, setSelectedConveyanceAllowanceComponent] = useState(null);
    const [selectedChildrenEducationAllowanceComponent, setSelectedChildrenEducationAllowanceComponent] = useState(null);
    const [selectedHostelExpenditureAllowanceComponent, setSelectedHostelExpenditureAllowanceComponent] = useState(null);
    const [customAllowances, setCustomAllowances] = useState({});
    const [bonuses, setBonuses] = useState({});
    const [commissions, setCommissions] = useState({});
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
    });
    const [reimbursements, setReimbursements] = useState({});
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [benefits, setBenefits] = useState({});

    const calculations = useSalaryCalculations({
        formData,
        selectedBasicComponent,
        selectedHouseRentAllowanceComponent,
        selectedDearnessAllowanceComponent,
        selectedConveyanceAllowanceComponent,
        selectedChildrenEducationAllowanceComponent,
        selectedHostelExpenditureAllowanceComponent,
        customAllowances,
        bonuses,
        commissions,
        reimbursements,
        statutoryComponentSpk,
        salaryComponent
    });

    const { hasCalculationError } = useErrorHandling(calculations, formData, isDataLoaded);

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
                dearnessAllowancePercentage: dataEmployeeSalaryDetail.dearnessAllowancePercentage?.toString() || '50',
                conveyanceAllowancePercentage: dataEmployeeSalaryDetail.conveyanceAllowancePercentage?.toString() || '50',
                childrenEducationAllowancePercentage: dataEmployeeSalaryDetail.childrenEducationAllowancePercentage?.toString() || '50',
                hostelExpenditureAllowancePercentage: dataEmployeeSalaryDetail.hostelExpenditureAllowancePercentage?.toString() || '50',
            }));
        }
    }, [dataEmployeeSalaryDetail, uuid]);

    useEffect(() => {
        if (dataHouseRentAllowanceComponent) {
            setFormData(prevFormData => ({
                ...prevFormData,
                hraAmount: dataHouseRentAllowanceComponent.amount?.toString() || '',
            }));
            if (salaryComponent?.earning) {
                const components = getComponentsByKeySalaryDetail(salaryComponent, "houseRentAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataHouseRentAllowanceComponent.salaryComponentEarningUuid
                );  
                setSelectedHouseRentAllowanceComponent(matchingComponent || null);
            }
        }
    }, [dataHouseRentAllowanceComponent, salaryComponent, uuid]);

    useEffect(() => {
        if (dataDearnessAllowanceComponent) {
            setFormData(prevFormData => ({
                ...prevFormData,
                dearnessAllowanceAmount: dataDearnessAllowanceComponent.amount?.toString() || '',
            }));
            if (salaryComponent?.earning) {
                const components = getComponentsByKeySalaryDetail(salaryComponent, "dearnessAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataDearnessAllowanceComponent.salaryComponentEarningUuid
                );  
                setSelectedDearnessAllowanceComponent(matchingComponent || null);
            }
        }
    }, [dataDearnessAllowanceComponent, salaryComponent, uuid]);

    useEffect(() => {
        if (dataConveyanceAllowanceComponent) {
            setFormData(prevFormData => ({
                ...prevFormData,
                conveyanceAllowanceAmount: dataConveyanceAllowanceComponent.amount?.toString() || '',
            }));
            if (salaryComponent?.earning) {
                const components = getComponentsByKeySalaryDetail(salaryComponent, "conveyanceAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataConveyanceAllowanceComponent.salaryComponentEarningUuid
                );  
                setSelectedConveyanceAllowanceComponent(matchingComponent || null);
            }
        }
    }, [dataConveyanceAllowanceComponent, salaryComponent, uuid]);

    useEffect(() => {
        if (dataChildrenEducationAllowanceComponent) {
            setFormData(prevFormData => ({
                ...prevFormData,
                childrenEducationAllowanceAmount: dataChildrenEducationAllowanceComponent.amount?.toString() || '',
            }));
            if (salaryComponent?.earning) {
                const components = getComponentsByKeySalaryDetail(salaryComponent, "childrenEducationAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataChildrenEducationAllowanceComponent.salaryComponentEarningUuid
                );  
                setSelectedChildrenEducationAllowanceComponent(matchingComponent || null);
            }
        }
    }, [dataChildrenEducationAllowanceComponent, salaryComponent, uuid]);

    useEffect(() => {
        if (dataHostelExpenditureAllowanceComponent) {
            setFormData(prevFormData => ({
                ...prevFormData,
                hostelExpenditureAllowanceAmount: dataHostelExpenditureAllowanceComponent.amount?.toString() || '',
            }));
            if (salaryComponent?.earning) {
                const components = getComponentsByKeySalaryDetail(salaryComponent, "hostelExpenditureAllowance");
                const matchingComponent = components.find(
                    component => component.uuid === dataHostelExpenditureAllowanceComponent.salaryComponentEarningUuid
                );  
                setSelectedHostelExpenditureAllowanceComponent(matchingComponent || null);
            }
        }
    }, [dataHostelExpenditureAllowanceComponent, salaryComponent, uuid]);

    useEffect(() => {
        if (dataBasicSalaryComponent) {
            setFormData(prevFormData => ({
                ...prevFormData,
                basicAmount: dataBasicSalaryComponent.amount?.toString() || '',
            }));
            if (salaryComponent?.earning) {
                const components = getComponentsByKeySalaryDetail(salaryComponent, "basic");
                const matchingComponent = components.find(
                    component => component.uuid === dataBasicSalaryComponent.salaryComponentEarningUuid
                );
                setSelectedBasicComponent(matchingComponent || null);
            }
        }
    }, [dataBasicSalaryComponent, salaryComponent, uuid]);

    useEffect(() => {
        if (salaryComponent?.earning) {
            const activeCustomAllowances = getComponentsByKeySalaryDetail(salaryComponent, "customAllowance");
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
        if (salaryComponent?.earning) {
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
        }
    }, [salaryComponent, dataBonusComponent, uuid]);
    
    useEffect(() => {
        if (salaryComponent?.earning) {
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
        }
    }, [salaryComponent, dataCommissionComponent, uuid]);

    useEffect(() => {
        let activeReimbursements = [];
        if (salaryComponent?.reimbursement) {
            activeReimbursements = salaryComponent.reimbursement.filter(
                item => item.markAsActive === true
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
            dearnessAllowancePercentage: parseFloat(formData.dearnessAllowancePercentage),
            dearnessAllowanceAmount: parseFloat(formData.dearnessAllowanceAmount) || null,
            conveyanceAllowancePercentage: parseFloat(formData.conveyanceAllowancePercentage),
            conveyanceAllowanceAmount: parseFloat(formData.conveyanceAllowanceAmount) || null,
            childrenEducationAllowancePercentage: parseFloat(formData.childrenEducationAllowancePercentage),
            childrenEducationAllowanceAmount: parseFloat(formData.childrenEducationAllowanceAmount) || null,
            hostelExpenditureAllowancePercentage: parseFloat(formData.hostelExpenditureAllowancePercentage),
            hostelExpenditureAllowanceAmount: parseFloat(formData.hostelExpenditureAllowanceAmount) || null,
            selectedBasicComponent: selectedBasicComponent?.uuid || null,
            selectedHouseRentAllowanceComponent: selectedHouseRentAllowanceComponent?.uuid || null,
            selectedDearnessAllowanceComponent: selectedDearnessAllowanceComponent?.uuid || null,
            selectedConveyanceAllowanceComponent: selectedConveyanceAllowanceComponent?.uuid || null,
            selectedChildrenEducationAllowanceComponent: selectedChildrenEducationAllowanceComponent?.uuid || null,
            selectedHostelExpenditureAllowanceComponent: selectedHostelExpenditureAllowanceComponent?.uuid || null,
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
            fixedAllowanceMonthly: calculations.fixedAllowance.monthly,
            fixedAllowanceAnnual: calculations.fixedAllowance.annual,
            totalMonthly: calculations.total.monthly,
            totalAnnual: calculations.total.annual,
            customAllowances: customAllowances,
            bonuses: bonuses,
            commissions: commissions,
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
                            <OneTimeEarningsRows 
                                salaryComponent={salaryComponent}
                                bonuses={bonuses}
                                setBonuses={setBonuses}
                                commissions={commissions}
                                setCommissions={setCommissions}
                                calculations={calculations}
                            />

                            <tr className="">
                                <td className="py-5 text-lg font-medium text-black">Earnings</td>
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
                            />
                            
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