import { Info, Download } from "@phosphor-icons/react";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import employeePortalStoreManagements from "../../../../store/tdPayroll/employeePortal";
import { useEffect } from "react";
import { calculateEPFBenefits } from "../../../../../helper/globalHelper";
import employeeStoreManagements from "../../../../store/tdPayroll/employee";
import statutoryComponentStoreManagements from "../../../../store/tdPayroll/setting/statutoryComponent";
import authStoreManagements from "../../../../store/tdPayroll/auth";

function SalaryStructureEmployeePortal() {
    const { 
        getSalaryStructureEmployee, 
        dataEmployeeSalaryDetail,
        dataBasicSalaryComponent,
        dataReimbursementComponent,
    } = employeePortalStoreManagements();
    const { fetchEmployeePersonalDetail, dataEmployeePersonalDetail } = employeeStoreManagements();
    const { fetchStatutoryComponent, statutoryComponentSpk } = statutoryComponentStoreManagements();
    const { user } = authStoreManagements();

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        
        if(!dataEmployeePersonalDetail){
            fetchEmployeePersonalDetail(access_token, null, "employee-portal");
        }
        
        getSalaryStructureEmployee(access_token);
        
        if (user?.uuid && !statutoryComponentSpk) {
            fetchStatutoryComponent(access_token, "spk", user.uuid);
        }
    }, [user?.uuid]);

    // Helper function to safely parse numbers
    const parseAmount = (value) => {
        return parseFloat(value || 0);
    };

    // Helper function to format currency
    const formatCurrency = (value) => {
        return parseAmount(value).toLocaleString('en-IN');
    };

    // Helper function to get component name by UUID with better error handling
    const getComponentName = (componentUuid, componentArray) => {
        if (!componentUuid || !componentArray) return null;
        
        if (Array.isArray(componentArray)) {
            const component = componentArray.find(item => item.uuid === componentUuid);
            return component?.name || component?.type || null;
        }
        
        if (componentArray.uuid === componentUuid) {
            return componentArray.name || componentArray.type || null;
        }
        
        return null;
    };

    // Calculate SPK Benefits dynamically
    const spkBenefits = calculateEPFBenefits(
        parseAmount(dataEmployeeSalaryDetail?.basicMonthly),
        statutoryComponentSpk,
        dataEmployeePersonalDetail
    );

    // Filter only employer costs (admin charges and employer contribution) - exclude employee
    const benefitsData = spkBenefits
        // .filter(item => item.type === 'employer_cost')
        .map(item => ({
            name: item.name,
            amount: item.monthly
        }));

    const benefitsWithoutEmployee = spkBenefits
        .filter(item => item.type === 'employer_cost')
        .map(item => ({
            name: item.name,
            amount: item.monthly
        }));

    const totalBenefitsMonthly = benefitsWithoutEmployee.reduce((sum, item) => sum + item.amount, 0);

    // REIMBURSEMENTS: Pure reimbursements only (exclude FBP items) - dengan deduplication
    const reimbursementsData = Array.from(
        new Map(
            dataEmployeeSalaryDetail?.SalaryDetailComponents
                ?.filter(item => 
                    item.type === "Reimbursements" && 
                    parseAmount(item.amount) > 0 &&
                    item.SalaryComponentReimbursement?.markAsActiv === true
                )
                ?.map(item => [
                    item.salaryComponentReimbursementUuid,
                    {
                        name: item.SalaryComponentReimbursement?.nameInPaysl || "Reimbursement",
                        amount: parseAmount(item.amount),
                        hasInfo: true
                    }
                ]) || []
        ).values()
    );

    // Calculate reimbursements breakdown dengan data yang sudah deduplicated
    const reimbursementsBreakdown = reimbursementsData.reduce((sum, item) => sum + item.amount, 0);

    // Replace mock data with actual API data
    const basicMonthly = parseAmount(dataEmployeeSalaryDetail?.basicMonthly);
    const fixedAllowanceMonthly = parseAmount(dataEmployeeSalaryDetail?.fixedAllowanceMonthly);
    
    const salaryData = {
        monthlyCTC: parseAmount(dataEmployeeSalaryDetail?.totalMonthly),
        yearlyCTC: parseAmount(dataEmployeeSalaryDetail?.totalAnnual || dataEmployeeSalaryDetail?.annualCTC),
        breakdown: {
            earnings: basicMonthly + fixedAllowanceMonthly,
            reimbursements: reimbursementsBreakdown,
            benefits: totalBenefitsMonthly
        }
    };

    // Data untuk pie chart
    const pieChartData = [
        { name: 'Earnings', value: salaryData.breakdown.earnings, color: '#10B981' },
        { name: 'Reimbursements', value: salaryData.breakdown.reimbursements, color: '#3B82F6' },
        { name: 'Benefits', value: salaryData.breakdown.benefits, color: '#F59E0B' }
    ];

    // EARNINGS: Basic + Fixed Allowance (only > 0)
    const earningsData = [];

    if (basicMonthly > 0) {
        earningsData.push({
            name: getComponentName(dataBasicSalaryComponent?.uuid, [dataBasicSalaryComponent]) || "Basic",
            amount: basicMonthly,
            type: "Basic"
        });
    }

    if (fixedAllowanceMonthly > 0) {
        earningsData.push({
            name: "Fixed Allowance",
            amount: fixedAllowanceMonthly,
            type: "Fixed Allowance"
        });
    }

    // Loading state
    if (!dataEmployeeSalaryDetail) {
        return (
            <div className="w-full h-full bg-white flex items-center justify-center">
                <div className="text-gray-500">Loading salary structure...</div>
            </div>
        );
    }

    return (
        <div className="w-full h-full bg-white pb-10">
            <div className="">
                {/* Header Section with Chart */}
                <div className="bg-gray-50 p-6">
                    <div className="flex items-center space-x-6">
                        {/* Pie Chart */}
                        <div className="flex-shrink-0">
                            <div className="relative w-24 h-24">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieChartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={25}
                                            outerRadius={45}
                                            paddingAngle={2}
                                            dataKey="value"
                                        >
                                            {pieChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-xs font-medium text-gray-600 text-center leading-3">
                                        Salary<br />Breakup
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        {/* CTC Info */}
                        <div className="flex-1">
                            <div className="flex items-baseline justify-start space-x-2 mb-1">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Monthly CTC: ₹{formatCurrency(salaryData.monthlyCTC)}.00
                                </h2>
                                <button className="text-blue-500 hover:text-blue-600 flex items-center space-x-1 text-sm border-l-2 border-gray-td-100 ps-2">
                                    <Download size={14} />
                                    <span>Salary Structure</span>
                                </button>
                            </div>
                            <p className="text-gray-500 text-sm mb-3">
                                Yearly CTC: ₹{formatCurrency(salaryData.yearlyCTC)}.00
                            </p>
                            
                            {/* Breakdown Cards */}
                            <div className="flex space-x-6">
                                <div className="border-l-4 border-green-500 pl-3">
                                    <div className="text-lg font-semibold text-gray-900">₹{formatCurrency(salaryData.breakdown.earnings)}.00</div>
                                    <div className="text-xs text-gray-600">Earnings</div>
                                </div>
                                <div className="border-l-4 border-blue-500 pl-3">
                                    <div className="text-lg font-semibold text-gray-900">₹{formatCurrency(salaryData.breakdown.reimbursements)}.00</div>
                                    <div className="text-xs text-gray-600">Reimbursements</div>
                                </div>
                                <div className="border-l-4 border-yellow-500 pl-3">
                                    <div className="text-lg font-semibold text-gray-900">₹{formatCurrency(salaryData.breakdown.benefits)}.00</div>
                                    <div className="text-xs text-gray-600">Benefits</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content in Single Column Layout */}
                <div className="">
                    {/* Earnings Section - Basic + Fixed Allowance */}
                    {earningsData.length > 0 && (
                        <div className="bg-white p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Earnings</h3>
                            <div className="w-1/2 grid grid-cols-1 md:grid-cols-1 gap-4">
                                {earningsData.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center py-2">
                                        <span className="text-gray-600">{item.name}</span>
                                        <span className="font-medium text-gray-900">₹{formatCurrency(item.amount)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Reimbursements Section - Pure Reimbursements Only */}
                    {reimbursementsData.length > 0 && (
                        <div className="bg-white w-1/2 ps-6 py-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reimbursements</h3>
                            <div className="space-y-3">
                                {reimbursementsData.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center py-2">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-gray-600">{item.name}</span>
                                            {item.hasInfo && (
                                                <Info size={16} className="text-gray-400" />
                                            )}
                                        </div>
                                        <span className="font-medium text-gray-900">₹{formatCurrency(item.amount)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Benefits Section - Admin Charges + Employer SPK (no employee contribution) */}
                    {benefitsData.length > 0 && (
                        <div className="bg-white w-1/2 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Benefits</h3>
                            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6">
                                {benefitsData.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center py-2">
                                        <span className="text-gray-600">{item.name}</span>
                                        <span className="font-medium text-gray-900">₹{formatCurrency(item.amount)}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Monthly CTC Total */}
                            <div className="-m-6 mt-4 p-6 border-y">
                                <div className="flex justify-end space-x-[20%] items-center">
                                    <span className="font-semibold text-gray-900 text-lg">Monthly CTC</span>
                                    <span className="text-2xl font-bold text-gray-900">₹{formatCurrency(salaryData.monthlyCTC)}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SalaryStructureEmployeePortal;
