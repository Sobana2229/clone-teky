import { Info, Download } from "@phosphor-icons/react";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import employeePortalStoreManagements from "../../../../store/tdPayroll/employeePortal";
import { useEffect } from "react";

function SalaryStructureEmployeePortal() {
    const { 
        getSalaryStructureEmployee, 
        dataEmployeeSalaryDetail,
        dataBasicSalaryComponent,
        dataCustomAllowanceSalaryComponent,
        dataBonusComponent,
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
        dataReimbursementComponent,
    } = employeePortalStoreManagements();

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        getSalaryStructureEmployee(access_token);
    }, []);

    // Helper function to safely parse numbers
    const parseAmount = (value) => {
        return parseFloat(value || 0);
    };

    // Helper function to format currency
    const formatCurrency = (value) => {
        return parseAmount(value).toLocaleString('en-IN');
    };

    // FIXED: Helper function to get component name by UUID with better error handling
    const getComponentName = (componentUuid, componentArray) => {
        if (!componentUuid || !componentArray) return null;
        
        // Handle if componentArray is array
        if (Array.isArray(componentArray)) {
            const component = componentArray.find(item => item.uuid === componentUuid);
            return component?.name || component?.type || null;
        }
        
        // Handle if componentArray is single object
        if (componentArray.uuid === componentUuid) {
            return componentArray.name || componentArray.type || null;
        }
        
        return null;
    };

    // Replace mock data with actual API data
    const salaryData = {
        monthlyCTC: parseAmount(dataEmployeeSalaryDetail?.totalMonthly),
        yearlyCTC: parseAmount(dataEmployeeSalaryDetail?.totalAnnual || dataEmployeeSalaryDetail?.annualCTC),
        breakdown: {
            earnings: parseAmount(dataEmployeeSalaryDetail?.fixedAllowanceMonthly),
            reimbursements: dataEmployeeSalaryDetail?.SalaryDetailComponents?.filter(item => item.type === "Reimbursements")?.reduce((sum, item) => sum + parseAmount(item.amount), 0) || 0,
            benefits: 6325.00 // This can be calculated from benefit components if available
        }
    };

    // Data untuk pie chart
    const pieChartData = [
        { name: 'Earnings', value: salaryData.breakdown.earnings, color: '#10B981' },
        { name: 'Reimbursements', value: salaryData.breakdown.reimbursements, color: '#3B82F6' },
        { name: 'Benefits', value: salaryData.breakdown.benefits, color: '#F59E0B' }
    ];

    // FIXED: Build earnings data from SalaryDetailComponents with complete mapping
    const earningsData = dataEmployeeSalaryDetail?.SalaryDetailComponents
        ?.filter(item => 
            item.type !== "Reimbursements" && 
            parseAmount(item.amount) > 0
        )
        ?.map(item => {
            let componentName = null;
            
            // Get component name based on type and UUID
            if (item.type === "Basic") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataBasicSalaryComponent);
            } else if (item.type === "House Rent Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataHouseRentAllowanceComponent);
            } else if (item.type === "Transport Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataTransportAllowanceComponent);
            } else if (item.type === "Project Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataProjectAllowanceComponent);
            } else if (item.type === "Telephone Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataTelephoneAllowanceComponent);
            } else if (item.type === "Shift Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataShiftAllowanceComponent);
            } else if (item.type === "Dearness Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataDearnessAllowanceComponent);
            } else if (item.type === "Conveyance Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataConveyanceAllowanceComponent);
            } else if (item.type === "Children Education Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataChildrenEducationAllowanceComponent);
            } else if (item.type === "Hostel Expenditure Allowance") { // ADDED: Now mapping this
                componentName = getComponentName(item.salaryComponentEarningUuid, dataHostelExpenditureAllowanceComponent);
            } else if (item.type === "Helper Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataHelperAllowanceComponent);
            } else if (item.type === "Travelling Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataTravellingAllowanceComponent);
            } else if (item.type === "Uniform Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataUniformAllowanceComponent);
            } else if (item.type === "Daily Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataDailyAllowanceComponent);
            } else if (item.type === "City Compensatory Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataCityCompensatoryAllowanceComponent);
            } else if (item.type === "Overtime Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataOvertimeAllowanceComponent);
            } else if (item.type === "Fixed Medical Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataFixedMedicalAllowanceComponent);
            } else if (item.type === "Food Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataFoodAllowanceComponent);
            } else if (item.type === "Holiday Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataHolidayAllowanceComponent);
            } else if (item.type === "Entertainment Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataEntertainmentAllowanceComponent);
            } else if (item.type === "Food Coupon") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataFoodCouponComponent);
            } else if (item.type === "Research Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataResearchAllowanceComponent);
            } else if (item.type === "Books And Periodicals Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataBooksAndPeriodicalsAllowanceComponent);
            } else if (item.type === "Leave Travel Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataLeaveTravelAllowanceComponent);
            } else if (item.type === "Telephone And Internet Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataTelephoneAndInternetAllowanceComponent);
            } else if (item.type === "Fuel Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataFuelAllowanceComponent);
            } else if (item.type === "Driver Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataDriverAllowanceComponent);
            } else if (item.type === "Vehicle Maintenance Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataVehicleMaintenanceAllowanceComponent);
            } else if (item.type === "Custom Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataCustomAllowanceSalaryComponent);
            } else if (item.type === "Bonus") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataBonusComponent);
            } else if (item.type === "Commission") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataCommissionComponent);
            } else if (item.type === "Gift Coupon") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataGiftCouponsComponent);
            }

            return {
                name: componentName || item.type || "Unknown Component",
                amount: parseAmount(item.amount)
            };
        }) || [];

    // FIXED: Build reimbursements data from SalaryDetailComponents
    const reimbursementsData = dataEmployeeSalaryDetail?.SalaryDetailComponents
        ?.filter(item => item.type === "Reimbursements" && parseAmount(item.amount) > 0)
        ?.map(item => ({
            name: getComponentName(item.salaryComponentReimbursementUuid, dataReimbursementComponent) || "Reimbursement",
            amount: parseAmount(item.amount),
            hasInfo: true
        })) || [];

    // Build flexible benefit data from specific allowance types
    const flexibleBenefitData = dataEmployeeSalaryDetail?.SalaryDetailComponents
        ?.filter(item => 
            (item.type === "Fuel Allowance" || 
             item.type === "Driver Allowance" || 
             item.type === "Vehicle Maintenance Allowance" || 
             item.type === "Gift Coupon") && 
            parseAmount(item.amount) > 0
        )
        ?.map(item => {
            let componentName = null;
            
            if (item.type === "Fuel Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataFuelAllowanceComponent);
            } else if (item.type === "Driver Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataDriverAllowanceComponent);
            } else if (item.type === "Vehicle Maintenance Allowance") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataVehicleMaintenanceAllowanceComponent);
            } else if (item.type === "Gift Coupon") {
                componentName = getComponentName(item.salaryComponentEarningUuid, dataGiftCouponsComponent);
            }

            return {
                name: componentName || item.type || "Unknown Component",
                amount: parseAmount(item.amount),
                hasInfo: true
            };
        }) || [];

    // Mock benefits data (you can replace this with actual benefit calculations)
    const benefitsData = [
        { name: "EPF - Employer Contribution", amount: 6000.00 },
        { name: "EDLI - Employer Contribution", amount: 75.00 },
        { name: "EPF Admin Charges - Employer Contribution", amount: 250.00 }
    ];

    const otherBenefitsData = {
        epfContribution: {
            employerContribution: "12.00% of PF Wages",
            yourContribution: "12.00% of PF Wages"
        }
    };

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
                    {/* Earnings Section */}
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

                    {/* Reimbursements Section */}
                    {(reimbursementsData.length > 0 || flexibleBenefitData.length > 0) && (
                        <div className="bg-white w-1/2 ps-6 py-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reimbursements</h3>
                            {reimbursementsData.length > 0 && (
                                <div className="space-y-3 mb-6">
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
                            )}

                            {/* Flexible Benefit Plan Components */}
                            {flexibleBenefitData.length > 0 && (
                                <div className="">
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="font-medium text-gray-700">Flexible Benefit Plan Components</h4>
                                        <button className="text-blue-500 hover:text-blue-600 text-sm">
                                            View Declaration
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                                        {flexibleBenefitData.map((item, index) => (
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
                        </div>
                    )}

                    {/* Benefits Section */}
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

                    {/* Other Benefits Section */}
                    <div className="w-1/2 bg-white p-6 border-b">
                        <div className="flex items-center space-x-2 mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Other Benefits</h3>
                            <Info size={16} className="text-gray-400" />
                        </div>
                        
                        <div>
                            <h4 className="font-medium text-gray-700 mb-3">EPF Contribution</h4>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center py-1">
                                    <span className="text-gray-600">• Employer Contribution</span>
                                    <span className="font-medium text-gray-900">{otherBenefitsData.epfContribution.employerContribution}</span>
                                </div>
                                <div className="flex justify-between items-center py-1">
                                    <span className="text-gray-600">• Your Contribution</span>
                                    <span className="font-medium text-gray-900">{otherBenefitsData.epfContribution.yourContribution}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SalaryStructureEmployeePortal;