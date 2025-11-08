import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { CaretDownIcon, CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import employeePortalStoreManagements from "../../../../store/tdPayroll/employeePortal";
import dayjs from "dayjs";

function AnnualEarningEmployeePortal() {
    const { 
        getSalaryStructureEmployee, 
        dataEmployeeAnnualEarning,
        loading,
        error
    } = employeePortalStoreManagements();

    // Generate Years sama seperti PayslipEmployeePortal
    const generateYears = () => {
        const currentYear = dayjs().year();
        const years = [];
        for (let i = 0; i < 5; i++) {
            years.push(currentYear - i);
        }
        return years;
    };

    const years = generateYears();
    const [selectedYear, setSelectedYear] = useState(years[0]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        getSalaryStructureEmployee(access_token, selectedYear);
    }, [selectedYear]);

    const handleYearChange = (year) => {
        setSelectedYear(year);
        setIsDropdownOpen(false);
        const access_token = localStorage.getItem("accessToken");
        getSalaryStructureEmployee(access_token, year);
    };

    // Helper function to get month data by key
    const getMonthDataByKey = (monthKey) => {
        if (dataEmployeeAnnualEarning && Array.isArray(dataEmployeeAnnualEarning)) {
            const monthItem = dataEmployeeAnnualEarning.find(item => item[monthKey]);
            return monthItem ? monthItem[monthKey] : {};
        }
        return {};
    };

    // Helper function to get monthly value from API data
    const getMonthlyValue = (year, monthIndex) => {
        const currentDate = dayjs();
        const currentYear = currentDate.year();
        const currentMonth = currentDate.month();
        
        // Only show data for past months or current month
        if (year < currentYear || (year === currentYear && monthIndex <= currentMonth)) {
            // Get actual data from API if available
            if (dataEmployeeAnnualEarning && Array.isArray(dataEmployeeAnnualEarning)) {
                const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 
                                  'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
                
                // Find the month data in the array
                const monthKey = monthNames[monthIndex];
                const monthData = getMonthDataByKey(monthKey);
                
                if (monthData && Object.keys(monthData).length > 0) {
                    // Calculate total monthly salary from the data
                    let totalMonthly = 0;
                    
                    // Add basic salary
                    if (monthData.basicMonthly) {
                        totalMonthly += parseFloat(monthData.basicMonthly);
                    }
                    
                    // Add fixed allowance
                    if (monthData.fixedAllowanceMonthly) {
                        totalMonthly += parseFloat(monthData.fixedAllowanceMonthly);
                    }
                    
                    // Add all other monthly allowances
                    const monthlyFields = [
                        'hraMonthly', 'dearnessAllowanceMonthly', 'conveyanceAllowanceMonthly',
                        'childrenEducationAllowanceMonthly', 'hostelExpenditureAllowanceMonthly',
                        'transportAllowanceMonthly', 'helperAllowanceMonthly', 'travellingAllowanceMonthly',
                        'uniformAllowanceMonthly', 'dailyAllowanceMonthly', 'cityCompensatoryAllowanceMonthly',
                        'overtimeAllowanceMonthly', 'telephoneAllowanceMonthly', 'fixedMedicalAllowanceMonthly',
                        'projectAllowanceMonthly', 'foodAllowanceMonthly', 'holidayAllowanceMonthly',
                        'entertainmentAllowanceMonthly', 'foodCouponMonthly', 'researchAllowanceMonthly',
                        'booksAndPeriodicalsAllowanceMonthly', 'fuelAllowanceMonthly', 'driverAllowanceMonthly',
                        'leaveTravelAllowanceMonthly', 'vehicleMaintenanceAllowanceMonthly',
                        'telephoneAndInternetAllowanceMonthly', 'shiftAllowanceMonthly'
                    ];
                    
                    monthlyFields.forEach(field => {
                        if (monthData[field]) {
                            totalMonthly += parseFloat(monthData[field]);
                        }
                    });
                    
                    // Convert to thousands for chart display
                    return Math.round(totalMonthly / 1000);
                }
            }
            
            // Fallback to sample data if no API data
            if (selectedYear === years[0] && monthIndex <= 8) { // Up to September
                return monthIndex === 6 ? 77 : 80; // July shows 77, others show 80
            }
        }
        return 0;
    };

    // Generate chart data based on selected year (January - December)
    const generateChartData = (year) => {
        return [
            { month: `Jan ${year}`, value: getMonthlyValue(year, 0) },
            { month: `Feb ${year}`, value: getMonthlyValue(year, 1) },
            { month: `Mar ${year}`, value: getMonthlyValue(year, 2) },
            { month: `Apr ${year}`, value: getMonthlyValue(year, 3) },
            { month: `May ${year}`, value: getMonthlyValue(year, 4) },
            { month: `Jun ${year}`, value: getMonthlyValue(year, 5) },
            { month: `Jul ${year}`, value: getMonthlyValue(year, 6) },
            { month: `Aug ${year}`, value: getMonthlyValue(year, 7) },
            { month: `Sep ${year}`, value: getMonthlyValue(year, 8) },
            { month: `Oct ${year}`, value: getMonthlyValue(year, 9) },
            { month: `Nov ${year}`, value: getMonthlyValue(year, 10) },
            { month: `Dec ${year}`, value: getMonthlyValue(year, 11) }
        ];
    };

    // Generate earnings data based on selected year
    const generateEarningsData = (year) => {
        // Get actual data from API if available
        if (dataEmployeeAnnualEarning && Array.isArray(dataEmployeeAnnualEarning)) {
            const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 
                              'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
            
            // Create components map from available months
            const componentsMap = new Map();
            
            // Process each month's data
            dataEmployeeAnnualEarning.forEach(monthItem => {
                Object.keys(monthItem).forEach(monthKey => {
                    const monthData = monthItem[monthKey];
                    if (monthData && Object.keys(monthData).length > 0) {
                        // Process basic components
                        if (monthData.basicMonthly && parseFloat(monthData.basicMonthly) > 0) {
                            if (!componentsMap.has('Basic')) {
                                componentsMap.set('Basic', {
                                    component: 'Basic',
                                    ytdTotal: 0,
                                    monthlyData: {}
                                });
                            }
                            const monthIndex = monthNames.indexOf(monthKey);
                            const comp = componentsMap.get('Basic');
                            comp.monthlyData[monthIndex] = parseFloat(monthData.basicMonthly);
                            comp.ytdTotal += parseFloat(monthData.basicMonthly);
                        }

                        // Process HRA
                        if (monthData.hraMonthly && parseFloat(monthData.hraMonthly) > 0) {
                            if (!componentsMap.has('House Rent Allowance')) {
                                componentsMap.set('House Rent Allowance', {
                                    component: 'House Rent Allowance',
                                    ytdTotal: 0,
                                    monthlyData: {}
                                });
                            }
                            const monthIndex = monthNames.indexOf(monthKey);
                            const comp = componentsMap.get('House Rent Allowance');
                            comp.monthlyData[monthIndex] = parseFloat(monthData.hraMonthly);
                            comp.ytdTotal += parseFloat(monthData.hraMonthly);
                        }

                        // Process Fixed Allowance
                        if (monthData.fixedAllowanceMonthly && parseFloat(monthData.fixedAllowanceMonthly) > 0) {
                            if (!componentsMap.has('Fixed Allowance')) {
                                componentsMap.set('Fixed Allowance', {
                                    component: 'Fixed Allowance',
                                    ytdTotal: 0,
                                    monthlyData: {}
                                });
                            }
                            const monthIndex = monthNames.indexOf(monthKey);
                            const comp = componentsMap.get('Fixed Allowance');
                            comp.monthlyData[monthIndex] = parseFloat(monthData.fixedAllowanceMonthly);
                            comp.ytdTotal += parseFloat(monthData.fixedAllowanceMonthly);
                        }

                        // Process other allowances dynamically
                        const allowanceFields = [
                            { key: 'transportAllowanceMonthly', name: 'Transport Allowance' },
                            { key: 'projectAllowanceMonthly', name: 'Project Allowance' },
                            { key: 'foodCouponMonthly', name: 'Food Coupon' },
                            { key: 'shiftAllowanceMonthly', name: 'Shift Allowance' },
                            { key: 'telephoneAllowanceMonthly', name: 'Telephone Allowance' },
                            { key: 'overtimeAllowanceMonthly', name: 'Overtime Allowance' },
                            { key: 'vehicleMaintenanceAllowanceMonthly', name: 'Vehicle Maintenance Allowance' }
                        ];

                        allowanceFields.forEach(field => {
                            if (monthData[field.key] && parseFloat(monthData[field.key]) > 0) {
                                if (!componentsMap.has(field.name)) {
                                    componentsMap.set(field.name, {
                                        component: field.name,
                                        ytdTotal: 0,
                                        monthlyData: {}
                                    });
                                }
                                const monthIndex = monthNames.indexOf(monthKey);
                                const comp = componentsMap.get(field.name);
                                comp.monthlyData[monthIndex] = parseFloat(monthData[field.key]);
                                comp.ytdTotal += parseFloat(monthData[field.key]);
                            }
                        });

                        // Process SalaryDetailComponents if available
                        if (monthData.SalaryDetailComponents && Array.isArray(monthData.SalaryDetailComponents)) {
                            monthData.SalaryDetailComponents.forEach(component => {
                                if (component.type === 'allowance' && parseFloat(component.amount) > 0) {
                                    const compName = component.name || component.componentName || 'Other Allowance';
                                    if (!componentsMap.has(compName)) {
                                        componentsMap.set(compName, {
                                            component: compName,
                                            ytdTotal: 0,
                                            monthlyData: {}
                                        });
                                    }
                                    const monthIndex = monthNames.indexOf(monthKey);
                                    const comp = componentsMap.get(compName);
                                    comp.monthlyData[monthIndex] = parseFloat(component.amount);
                                    comp.ytdTotal += parseFloat(component.amount);
                                }
                            });
                        }
                    }
                });
            });
            
            // Convert map to array and format for table
            return Array.from(componentsMap.values()).map(comp => ({
                component: comp.component,
                ytdTotal: comp.ytdTotal,
                [`december${year}`]: comp.monthlyData[11] || 0,
                [`november${year}`]: comp.monthlyData[10] || 0,
                [`october${year}`]: comp.monthlyData[9] || 0,
                [`september${year}`]: comp.monthlyData[8] || 0
            }));
        }

        // Fallback to sample data structure
        const sampleComponents = [
            { name: 'Basic', multiplier: 1 },
            { name: 'House Rent Allowance', multiplier: 0.3 },
            { name: 'Fixed Allowance', multiplier: 0.14 },
            { name: 'Transport Allowance', multiplier: 0.032 },
            { name: 'Project Allowance', multiplier: 0.12 },
            { name: 'Food Coupon', multiplier: 0.1 },
            { name: 'Shift Allowance', multiplier: 0.08 }
        ];

        return sampleComponents.map(comp => {
            const baseAmount = 50000 * comp.multiplier;
            return {
                component: comp.name,
                ytdTotal: baseAmount * 4,
                [`december${year}`]: year === years[0] ? 0 : baseAmount,
                [`november${year}`]: year === years[0] ? 0 : baseAmount,
                [`october${year}`]: year === years[0] ? 0 : baseAmount,
                [`september${year}`]: year === years[0] ? baseAmount : baseAmount
            };
        });
    };

    // Generate contributions data
    const generateContributionsData = (year) => {
        if (dataEmployeeAnnualEarning && Array.isArray(dataEmployeeAnnualEarning)) {
            // Calculate EPF and other statutory contributions from actual data
            const contributionsData = [];
            const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 
                              'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
            
            // Check for EPF contributions in available months
            const epfData = { ytdTotal: 0, monthlyData: {} };
            
            dataEmployeeAnnualEarning.forEach(monthItem => {
                Object.keys(monthItem).forEach(monthKey => {
                    const monthData = monthItem[monthKey];
                    if (monthData && Object.keys(monthData).length > 0) {
                        // Calculate EPF from basic salary (typically 12%)
                        if (monthData.basicMonthly) {
                            const basicSalary = parseFloat(monthData.basicMonthly);
                            const epfContribution = Math.round(basicSalary * 0.12);
                            const monthIndex = monthNames.indexOf(monthKey);
                            
                            epfData.monthlyData[monthIndex] = epfContribution;
                            epfData.ytdTotal += epfContribution;
                        }

                        // Process SalaryDetailComponents for other contributions
                        if (monthData.SalaryDetailComponents && Array.isArray(monthData.SalaryDetailComponents)) {
                            monthData.SalaryDetailComponents.forEach(component => {
                                if (component.type === 'contribution' && parseFloat(component.amount) > 0) {
                                    const compName = component.name || component.componentName || 'Other Contribution';
                                    // Add to contributions data
                                }
                            });
                        }
                    }
                });
            });

            if (epfData.ytdTotal > 0) {
                contributionsData.push({
                    component: 'EPF Contribution',
                    ytdTotal: epfData.ytdTotal,
                    [`december${year}`]: epfData.monthlyData[11] || 0,
                    [`november${year}`]: epfData.monthlyData[10] || 0,
                    [`october${year}`]: epfData.monthlyData[9] || 0,
                    [`september${year}`]: epfData.monthlyData[8] || 0
                });
            }

            return contributionsData;
        }

        return [{
            component: 'EPF Contribution',
            ytdTotal: 24000.00,
            [`december${year}`]: year === years[0] ? 0 : 6000.00,
            [`november${year}`]: year === years[0] ? 0 : 6000.00,
            [`october${year}`]: year === years[0] ? 0 : 6000.00,
            [`september${year}`]: year === years[0] ? 6000.00 : 6000.00
        }];
    };

    // Generate deductions data
    const generateDeductionsData = (year) => {
        if (dataEmployeeAnnualEarning && Array.isArray(dataEmployeeAnnualEarning)) {
            const deductionsMap = new Map();
            const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 
                              'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

            dataEmployeeAnnualEarning.forEach(monthItem => {
                Object.keys(monthItem).forEach(monthKey => {
                    const monthData = monthItem[monthKey];
                    if (monthData && Object.keys(monthData).length > 0) {
                        // Process SalaryDetailComponents for deductions
                        if (monthData.SalaryDetailComponents && Array.isArray(monthData.SalaryDetailComponents)) {
                            monthData.SalaryDetailComponents.forEach(component => {
                                if (component.type === 'deduction' && parseFloat(component.amount) > 0) {
                                    const compName = component.name || component.componentName || 'Other Deduction';
                                    if (!deductionsMap.has(compName)) {
                                        deductionsMap.set(compName, {
                                            component: compName,
                                            ytdTotal: 0,
                                            monthlyData: {}
                                        });
                                    }
                                    const monthIndex = monthNames.indexOf(monthKey);
                                    const comp = deductionsMap.get(compName);
                                    comp.monthlyData[monthIndex] = parseFloat(component.amount);
                                    comp.ytdTotal += parseFloat(component.amount);
                                }
                            });
                        }
                        
                        // TAMBAHAN: Fallback kalo ga ada detail, ambil dari field deductions total
                        if (monthData.deductions && parseFloat(monthData.deductions) > 0) {
                            // Cek dulu apakah sudah ada data dari SalaryDetailComponents
                            let hasDetailedDeductions = false;
                            if (monthData.SalaryDetailComponents && Array.isArray(monthData.SalaryDetailComponents)) {
                                hasDetailedDeductions = monthData.SalaryDetailComponents.some(
                                    comp => comp.type === 'deduction' && parseFloat(comp.amount) > 0
                                );
                            }
                            
                            // Kalo ga ada detail, pake total deductions
                            if (!hasDetailedDeductions) {
                                const compName = 'Total Deductions';
                                if (!deductionsMap.has(compName)) {
                                    deductionsMap.set(compName, {
                                        component: compName,
                                        ytdTotal: 0,
                                        monthlyData: {}
                                    });
                                }
                                const monthIndex = monthNames.indexOf(monthKey);
                                const comp = deductionsMap.get(compName);
                                comp.monthlyData[monthIndex] = parseFloat(monthData.deductions);
                                comp.ytdTotal += parseFloat(monthData.deductions);
                            }
                        }
                    }
                });
            });

            // Kalo ada data, return array
            if (deductionsMap.size > 0) {
                return Array.from(deductionsMap.values()).map(comp => ({
                    component: comp.component,
                    ytdTotal: comp.ytdTotal,
                    [`december${year}`]: comp.monthlyData[11] || 0,
                    [`november${year}`]: comp.monthlyData[10] || 0,
                    [`october${year}`]: comp.monthlyData[9] || 0,
                    [`september${year}`]: comp.monthlyData[8] || 0
                }));
            }
        }

        // Fallback ke empty array kalo ga ada data sama sekali
        return [];
    };

    // Calculate totals
    const calculateTotals = (earningsData, contributionsData, deductionsData, year) => {
        const totalEarnings = earningsData.reduce((acc, item) => ({
            ytdTotal: acc.ytdTotal + item.ytdTotal,
            [`december${year}`]: acc[`december${year}`] + item[`december${year}`],
            [`november${year}`]: acc[`november${year}`] + item[`november${year}`],
            [`october${year}`]: acc[`october${year}`] + item[`october${year}`],
            [`september${year}`]: acc[`september${year}`] + item[`september${year}`]
        }), {
            ytdTotal: 0,
            [`december${year}`]: 0,
            [`november${year}`]: 0,
            [`october${year}`]: 0,
            [`september${year}`]: 0
        });

        const totalStatutories = contributionsData.reduce((acc, item) => ({
            ytdTotal: acc.ytdTotal + item.ytdTotal,
            [`december${year}`]: acc[`december${year}`] + item[`december${year}`],
            [`november${year}`]: acc[`november${year}`] + item[`november${year}`],
            [`october${year}`]: acc[`october${year}`] + item[`october${year}`],
            [`september${year}`]: acc[`september${year}`] + item[`september${year}`]
        }), {
            ytdTotal: 0,
            [`december${year}`]: 0,
            [`november${year}`]: 0,
            [`october${year}`]: 0,
            [`september${year}`]: 0
        });

        const totalDeductions = deductionsData.reduce((acc, item) => ({
            ytdTotal: acc.ytdTotal + item.ytdTotal,
            [`december${year}`]: acc[`december${year}`] + item[`december${year}`],
            [`november${year}`]: acc[`november${year}`] + item[`november${year}`],
            [`october${year}`]: acc[`october${year}`] + item[`october${year}`],
            [`september${year}`]: acc[`september${year}`] + item[`september${year}`]
        }), {
            ytdTotal: 0,
            [`december${year}`]: 0,
            [`november${year}`]: 0,
            [`october${year}`]: 0,
            [`september${year}`]: 0
        });

        // UBAH: Ambil Take Home dari netPayMonthly API
        const takeHome = {
            ytdTotal: 0,
            [`december${year}`]: 0,
            [`november${year}`]: 0,
            [`october${year}`]: 0,
            [`september${year}`]: 0
        };

        if (dataEmployeeAnnualEarning && Array.isArray(dataEmployeeAnnualEarning)) {
            const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 
                            'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
            
            dataEmployeeAnnualEarning.forEach(monthItem => {
                Object.keys(monthItem).forEach(monthKey => {
                    const monthData = monthItem[monthKey];
                    if (monthData && Object.keys(monthData).length > 0 && monthData.netPayMonthly) {
                        const netPay = parseFloat(monthData.netPayMonthly);
                        const monthIndex = monthNames.indexOf(monthKey);
                        
                        takeHome.ytdTotal += netPay;
                        
                        // Map ke column yang sesuai
                        if (monthIndex === 11) { // December
                            takeHome[`december${year}`] = netPay;
                        } else if (monthIndex === 10) { // November
                            takeHome[`november${year}`] = netPay;
                        } else if (monthIndex === 9) { // October
                            takeHome[`october${year}`] = netPay;
                        } else if (monthIndex === 8) { // September
                            takeHome[`september${year}`] = netPay;
                        }
                    }
                });
            });
        }

        return { totalEarnings, totalStatutories, totalDeductions, takeHome };
    };

    // Generate data based on selected year
    const chartData = generateChartData(selectedYear);
    const earningsData = generateEarningsData(selectedYear);
    const contributionsData = generateContributionsData(selectedYear);
    const deductionsData = generateDeductionsData(selectedYear);
    const totalsData = calculateTotals(earningsData, contributionsData, deductionsData, selectedYear);

    const formatCurrency = (amount) => {
        return `₹${amount.toLocaleString()}`;
    };

    // Get month column headers dynamically
    const getMonthHeaders = (year) => {
        return [
            { key: `december${year}`, label: `December ${year}` },
            { key: `november${year}`, label: `November ${year}` },
            { key: `october${year}`, label: `October ${year}` },
            { key: `september${year}`, label: `September ${year}` }
        ];
    };

    const monthHeaders = getMonthHeaders(selectedYear);

    if (loading) {
        return (
            <div className="w-full h-full bg-white flex items-center justify-center">
                <div className="text-gray-500">Loading annual earning data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full h-full bg-white flex items-center justify-center">
                <div className="text-red-500">Error loading annual earning data: {error}</div>
            </div>
        );
    }

    return (
        <div className="w-full h-[890px] overflow-y-auto">
            <div className="p-6">
                {/* Header Section */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="text-xl font-semibold text-gray-900">
                            For the year: {selectedYear}
                        </h1>
                        <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-blue-600">▼</span>
                            <span className="text-sm text-gray-600">Year :</span>
                            <div className="relative">
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center space-x-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                                >
                                    <span>{selectedYear}</span>
                                    <CaretDownIcon 
                                        size={16} 
                                        className={`transition-transform duration-200 ${
                                            isDropdownOpen ? 'rotate-180' : ''
                                        }`}
                                    />
                                </button>

                                {isDropdownOpen && (
                                    <div className="absolute top-full right-0 mt-1 w-24 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                                        <div className="py-1">
                                            {years.map((year) => (
                                                <button
                                                    key={year}
                                                    onClick={() => handleYearChange(year)}
                                                    className={`block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                                                        selectedYear === year 
                                                            ? 'bg-blue-50 text-blue-600' 
                                                            : 'text-gray-700'
                                                    }`}
                                                >
                                                    {year}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Line Chart */}
                    <div className="w-1/2 bg-white rounded-lg shadow-sm p-6 mb-6">
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis 
                                        dataKey="month" 
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#666' }}
                                        angle={-45}
                                        textAnchor="end"
                                        height={60}
                                    />
                                    <YAxis 
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#666' }}
                                        domain={[0, 'dataMax + 10']}
                                        tickFormatter={(value) => `${value}k`}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="value" 
                                        stroke="#3B82F6" 
                                        strokeWidth={2}
                                        dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                                        activeDot={{ r: 6, fill: '#1D4ED8' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Earnings Table */}
                <div className="w-1/2 bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-80">
                                        Component
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        YTD Total
                                    </th>
                                    {monthHeaders.map((header, index) => (
                                        <th key={header.key} scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            {header.label}
                                            {index === monthHeaders.length - 1 && (
                                                <div className="flex items-center justify-end mt-1 space-x-1">
                                                    <CaretLeftIcon size={12} className="text-gray-400 cursor-pointer hover:text-gray-600" />
                                                    <CaretRightIcon size={12} className="text-gray-400 cursor-pointer hover:text-gray-600" />
                                                </div>
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {/* Earnings Section */}
                                <tr className="bg-gray-50">
                                    <td colSpan={6} className="px-6 py-3 text-sm font-medium text-gray-900">
                                        Earnings
                                    </td>
                                </tr>
                                {earningsData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-900">{row.component}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                                            {formatCurrency(row.ytdTotal)}
                                        </td>
                                        {monthHeaders.map(header => (
                                            <td key={header.key} className="px-6 py-4 text-sm text-gray-900 text-right">
                                                {formatCurrency(row[header.key])}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                                
                                {/* Total Earnings */}
                                <tr className="bg-blue-50">
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">Total Earnings</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalEarnings.ytdTotal)}
                                    </td>
                                    {monthHeaders.map(header => (
                                        <td key={header.key} className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                            {formatCurrency(totalsData.totalEarnings[header.key])}
                                        </td>
                                    ))}
                                </tr>

                                {/* Contributions Section */}
                                <tr className="bg-gray-50">
                                    <td colSpan={6} className="px-6 py-3 text-sm font-medium text-gray-900">
                                        Contributions
                                    </td>
                                </tr>
                                {contributionsData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-900">{row.component}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                                            {formatCurrency(row.ytdTotal)}
                                        </td>
                                        {monthHeaders.map(header => (
                                            <td key={header.key} className="px-6 py-4 text-sm text-gray-900 text-right">
                                                {formatCurrency(row[header.key])}
                                            </td>
                                        ))}
                                    </tr>
                                ))}

                                {/* Total Statutories */}
                                <tr className="bg-green-50">
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">Total Statutories</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalStatutories.ytdTotal)}
                                    </td>
                                    {monthHeaders.map(header => (
                                        <td key={header.key} className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                            {formatCurrency(totalsData.totalStatutories[header.key])}
                                        </td>
                                    ))}
                                </tr>

                                {/* Deductions Section */}
                                <tr className="bg-gray-50">
                                    <td colSpan={6} className="px-6 py-3 text-sm font-medium text-gray-900">
                                        Deductions
                                    </td>
                                </tr>
                                {deductionsData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-900">{row.component}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                                            {formatCurrency(row.ytdTotal)}
                                        </td>
                                        {monthHeaders.map(header => (
                                            <td key={header.key} className="px-6 py-4 text-sm text-gray-900 text-right">
                                                {formatCurrency(row[header.key])}
                                            </td>
                                        ))}
                                    </tr>
                                ))}

                                {/* Total Deductions */}
                                <tr className="bg-red-50">
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">Total Deductions</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalDeductions.ytdTotal)}
                                    </td>
                                    {monthHeaders.map(header => (
                                        <td key={header.key} className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                            {formatCurrency(totalsData.totalDeductions[header.key])}
                                        </td>
                                    ))}
                                </tr>

                                {/* Take Home */}
                                <tr className="bg-emerald-50">
                                    <td className="px-6 py-4 text-lg font-bold text-gray-900">Take Home</td>
                                    <td className="px-6 py-4 text-lg font-bold text-emerald-700 text-right">
                                        {formatCurrency(totalsData.takeHome.ytdTotal)}
                                    </td>
                                    {monthHeaders.map(header => (
                                        <td key={header.key} className="px-6 py-4 text-base font-semibold text-gray-900 text-right">
                                            {formatCurrency(totalsData.takeHome[header.key])}
                                        </td>
                                    ))}
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Empty State if no data */}
                    {earningsData.length === 0 && (
                        <div className="text-center py-12">
                            <div className="text-gray-500">
                                <p className="text-lg font-medium">No earnings data found</p>
                                <p className="text-sm mt-1">No annual earning data available for the selected year.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AnnualEarningEmployeePortal;