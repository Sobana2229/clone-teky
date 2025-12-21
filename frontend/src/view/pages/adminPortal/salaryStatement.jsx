import { useState, useEffect, useRef } from "react";
import { CaretLeftIcon, CaretRightIcon, Calendar, CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import dayjs from "dayjs";
import authStoreManagements from "../../../store/tdPayroll/auth";
import reportStoreManagements from "../../../store/tdPayroll/report";
import PeriodPickerWithQuickOptions from "../../component/reports/PeriodPickerWithQuickOptions";
import { useNavigate } from "react-router-dom";

function SalaryStatement() {
    const { user } = authStoreManagements();
    const { fetchDataReport, dataSalaryStatement, loading: reportLoading } = reportStoreManagements();
    const navigate = useNavigate();
    const today = dayjs();
    const [selectedPeriod, setSelectedPeriod] = useState(today.format("YYYY-MM"));

    const [reportData, setReportData] = useState({
        organizationName: user?.organization?.organizationDetail?.name,
        startDate: today.startOf("month"),
        endDate: today.endOf("month"),
        loans: [],
    });

    // Fetch salary statement report when period changes (bulk fetch)
    useEffect(() => {
        const fetchReportData = async () => {
            const access_token = localStorage.getItem("accessToken");
            if (!access_token) return;
            
            const periodDate = dayjs(selectedPeriod);
            const dateRange = {
                startDate: periodDate.startOf("month").format("YYYY-MM-DD"),
                endDate: periodDate.endOf("month").format("YYYY-MM-DD")
            };

            try {
                await fetchDataReport(access_token, dateRange, "salary-statement");
            } catch (error) {
                // console.error("[SalaryStatement] Failed to fetch salary statement report:", error);
            }
        };
        
        fetchReportData();
    }, [selectedPeriod]);

    // Process salary statement data from bulk fetch
    useEffect(() => {
        if (!dataSalaryStatement || !Array.isArray(dataSalaryStatement) || dataSalaryStatement.length === 0) {
            setReportData(prev => ({ ...prev, loans: [] }));
            return;
        }

        const periodDate = dayjs(selectedPeriod);

        // Map employees to table row format directly from bulk data
        const mappedLoans = dataSalaryStatement.map((employee, index) => {
            const earningsObj = employee.earnings || {};
            
            // Map backend earnings keys to frontend display format
            const earningsData = {
                "Basic": earningsObj.basic || 0,
                "Custom Allowance": earningsObj.customAllowance || 0,
                "Bonus": earningsObj.bonus || 0,
                "House Rent Allowance": earningsObj.hraMonthly || 0,
                "Dearness Allowance": earningsObj.dearnessAllowanceMonthly || 0,
                "Conveyance Allowance": earningsObj.conveyanceAllowanceMonthly || 0,
                "Commission": earningsObj.commission || 0,
                "Children Education Allowance": earningsObj.childrenEducationAllowanceMonthly || 0,
                "Hostel Expenditure Allowance": earningsObj.hostelExpenditureAllowanceMonthly || 0,
                "Transport Allowance": earningsObj.transportAllowanceMonthly || 0,
                "Helper Allowance": earningsObj.helperAllowanceMonthly || 0,
                "Travelling Allowance": earningsObj.travellingAllowanceMonthly || 0,
                "Uniform Allowance": earningsObj.uniformAllowanceMonthly || 0,
                "Daily Allowance": earningsObj.dailyAllowanceMonthly || 0,
                "City Compensatory Allowance": earningsObj.cityCompensatoryAllowanceMonthly || 0,
                "Overtime Allowance": earningsObj.overtimeAllowanceMonthly || 0,
                "Telephone Allowance": earningsObj.telephoneAllowanceMonthly || 0,
                "Fixed Medical Allowance": earningsObj.fixedMedicalAllowanceMonthly || 0,
                "Project Allowance": earningsObj.projectAllowanceMonthly || 0,
                "Food Allowance": earningsObj.foodAllowanceMonthly || 0,
                "Holiday Allowance": earningsObj.holidayAllowanceMonthly || 0,
                "Entertainment Allowance": earningsObj.entertainmentAllowanceMonthly || 0,
                "Food Coupon": earningsObj.foodCouponMonthly || 0,
                "Gift Coupon": earningsObj.giftCouponMonthly || 0,
                "Research Allowance": earningsObj.researchAllowanceMonthly || 0,
                "Books And Periodicals Allowance": earningsObj.booksAndPeriodicalsAllowanceMonthly || 0,
                "Shift Allowance": earningsObj.shiftAllowanceMonthly || 0,
                "Fuel Allowance": earningsObj.fuelAllowanceMonthly || 0,
                "Driver Allowance": earningsObj.driverAllowanceMonthly || 0,
                "Leave Travel Allowance": earningsObj.leaveTravelAllowanceMonthly || 0,
                "Vehicle Maintenance Allowance": earningsObj.vehicleMaintenanceAllowanceMonthly || 0,
                "Telephone And Internet Allowance": earningsObj.telephoneAndInternetAllowanceMonthly || 0,
            };

            return {
                id: index + 1,
                employeeUuid: employee.employeeUuid,
                employeeId: employee.employeeId || '-',
                employeeName: employee.employeeName || '-',
                earnings: earningsData,
                reimbursements: employee.reimbursements || 0,
                reimbursementsList: employee.reimbursementsList || [],
                benefitsList: employee.benefitsList || [],
                deductionsList: employee.deductionsList || [],
                taxes: employee.taxes || 0,
                totalDeductions: employee.deductions || 0,
                grossPay: employee.grossPay || 0,
                netPay: employee.netPay || 0,
            };
        });
        
        setReportData({
            organizationName: user?.organization?.organizationDetail?.name,
            startDate: periodDate.startOf("month"),
            endDate: periodDate.endOf("month"),
            loans: mappedLoans,
        });
    }, [dataSalaryStatement, selectedPeriod, user]);

    // Period picker handlers
    const handlePeriodSelect = (period) => {
        setSelectedPeriod(period);
    };

    const formatPeriodDisplay = (period) => {
        if (!period) return "Select Month";
        const periodDate = dayjs(period);
        const currentMonth = dayjs();
        const prevMonth = currentMonth.subtract(1, "month");

        if (periodDate.isSame(prevMonth, "month")) {
            return "Previous Month";
        }
        if (periodDate.isSame(currentMonth, "month")) {
            return "Current Month";
        }
        return periodDate.format("MMMM YYYY");
    };

    const handlePreviousPeriod = () => {
        const newPeriod = dayjs(selectedPeriod).subtract(1, "month").format("YYYY-MM");
        handlePeriodSelect(newPeriod);
    };

    const handleNextPeriod = () => {
        const newPeriod = dayjs(selectedPeriod).add(1, "month").format("YYYY-MM");
        handlePeriodSelect(newPeriod);
    };

    const formatDateRange = (startDate, endDate) => {
        if (!startDate || !endDate) return '';
        return `${startDate.format("DD-MMM-YYYY")} - ${endDate.format("DD-MMM-YYYY")}`;
    };

    // Earnings types from salaryComponentEarningType
    const earningTypes = [
        "Basic", 
        "Custom Allowance", 
        "Bonus", 
        "House Rent Allowance", 
        "Dearness Allowance", 
        "Conveyance Allowance", 
        "Commission", 
        "Children Education Allowance",
        "Hostel Expenditure Allowance",
        "Transport Allowance",
        "Helper Allowance",
        "Travelling Allowance",
        "Uniform Allowance",
        "Daily Allowance",
        "City Compensatory Allowance",
        "Overtime Allowance",
        "Telephone Allowance",
        "Fixed Medical Allowance",
        "Project Allowance",
        "Food Allowance",
        "Holiday Allowance",
        "Entertainment Allowance",
        "Food Coupon",
        "Gift Coupon",
        "Research Allowance",
        "Books And Periodicals Allowance",
        "Shift Allowance",
        "Fuel Allowance",
        "Driver Allowance",
        "Leave Travel Allowance",
        "Vehicle Maintenance Allowance",
        "Telephone And Internet Allowance"
    ];

    // Show all employees (no pagination)
    const allLoans = reportData.loans;

    // cobain kalo byk data
    // const allLoans = [
    //     ...reportData.loans,
    //     ...reportData.loans,
    //     ...reportData.loans,
    //     ...reportData.loans,
    //     ...reportData.loans,
    //     ...reportData.loans,
    //     ...reportData.loans,
    //     ...reportData.loans,
    //     ...reportData.loans,
    // ];

    const buildUniqueLabels = (rows, listKey) => {
        const seen = new Set();
        const labels = [];
        (rows || []).forEach((row) => {
            const list = row?.[listKey] || [];
            list.forEach((item) => {
                const label = item?.label;
                if (!label) return;
                if (seen.has(label)) return;
                seen.add(label);
                labels.push(label);
            });
        });
        return labels;
    };

    const reimbursementsHeaderLabels = buildUniqueLabels(allLoans, 'reimbursementsList');
    const deductionsHeaderLabels = buildUniqueLabels(allLoans, 'deductionsList');

    const getAmountByLabel = (list, label) => {
        const found = (list || []).find((item) => item?.label === label);
        return parseFloat(found?.amount) || 0;
    };

    // Calculate totals for all columns dynamically
    const calculateTotals = () => {
        const initialTotals = {
            earnings: {},
            reimbursements: 0,
            epfContribution: 0,
            taxes: 0,
            totalDeductions: 0,
            grossPay: 0,
            netPay: 0,
        };
        earningTypes.forEach(type => {
            initialTotals.earnings[type] = 0;
        });

        return allLoans.reduce((totals, row) => {
            // Sum earnings
            earningTypes.forEach(type => {
                totals.earnings[type] += (row.earnings?.[type] || 0);
            });
            totals.reimbursements += (row.reimbursements || 0);
            totals.epfContribution += (row.epfContribution || 0);
            totals.taxes += (row.taxes || 0);
            totals.totalDeductions += (row.totalDeductions || 0);
            totals.grossPay += (row.grossPay || 0);
            totals.netPay += (row.netPay || 0);
            return totals;
        }, initialTotals);
    };

    const totals = calculateTotals();

    const formatCurrency = (value) => {
        if (!value && value !== 0) return "$0.00";
        const numValue = typeof value === "string" ? parseFloat(value) : value;
        return `$${numValue.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    // Right table headers with structure for multi-row
    // If reimbursements/deductions have no data for the selected period, do NOT render the section
    // to avoid invalid colSpan=0 which can break the table layout.
    const headersForRender = [
        {
            label: "EARNINGS",
            colspan: earningTypes.length,
            subHeaders: earningTypes.map(e => e.toUpperCase())
        },
        {
            label: "GROSS PAY",
            colspan: 1,
            rowSpan: 2,
            width: '44',
            hideBorderBottom: true,
        },
        ...(reimbursementsHeaderLabels.length > 0
            ? [
                {
                    label: "REIMBURSEMENTS",
                    colspan: reimbursementsHeaderLabels.length,
                    subHeaders: reimbursementsHeaderLabels,
                }
            ]
            : []),
        {
            label: "BENEFITS",
            colspan: 3,
            subHeaders: [
                "EMPLOYEE CONTRIBUTION",
                "EMPLOYER CONTRIBUTION",
                "ADMIN FEES"
            ]
        },
        ...(deductionsHeaderLabels.length > 0
            ? [
                {
                    label: "DEDUCTIONS",
                    colspan: deductionsHeaderLabels.length,
                    subHeaders: deductionsHeaderLabels,
                }
            ]
            : []),
        {
            label: "NET PAY",
            colspan: 1,
            rowSpan: 2,
            width: '44',
            hideBorderBottom: true,
        }
    ];

    /* for movable table */
    const [scrollLeft, setScrollLeft] = useState(0);
    const [scrollTop, setScrollTop] = useState(0);
    const lastUpdate = useRef(0);
    const [buttonPosition, setButtonPosition] = useState({ top: '20%' });
    
    const mainScrollRef = useRef(null);
    const headerScrollRef = useRef(null);
    const bodyScrollRef = useRef(null);

    const scrollLeftAction = () => {
        if (bodyScrollRef.current) {
            const currentScroll = bodyScrollRef.current.scrollLeft;
            bodyScrollRef.current.scrollLeft = currentScroll - 50;
            // const scrollAmount = bodyScrollRef.current.clientWidth * 0.12;
            // bodyScrollRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        }
    };

    const scrollRightAction = () => {
        if (bodyScrollRef.current) {
            const currentScroll = bodyScrollRef.current.scrollLeft;
            bodyScrollRef.current.scrollLeft = currentScroll + 50;
            // const scrollAmount = bodyScrollRef.current.clientWidth * 0.12;
            // bodyScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    // ganti logic kek gini biar improve performance
    const handleTableMouseMove = (event) => {
        const now = Date.now();
        if (now - lastUpdate.current < 16) return;
        lastUpdate.current = now;

        const row = event.target.closest('tr');
        if (!row) return;

        const rect = row.getBoundingClientRect();
        const containerRect = mainScrollRef.current.getBoundingClientRect();
        const relativeTop = rect.top - containerRect.top + rect.height / 2;
        setButtonPosition({ top: `${relativeTop + scrollTop - 20}px` });
    };

    const handleScroll = () => {
        if (mainScrollRef.current) {
            setScrollTop(mainScrollRef.current.scrollTop);
        }
    };

    const handleHeaderScroll = (e) => {
        console.log("apasi ni", e.target.scrollLeft)
        if (bodyScrollRef.current) {
            bodyScrollRef.current.scrollLeft = e.target.scrollLeft;
            // setScrollLeft(bodyScrollRef.current.scrollLeft);

        }
    };

    const handleBodyScroll = (e) => {
        if (headerScrollRef.current) {
            headerScrollRef.current.scrollLeft = e.target.scrollLeft;
            // setScrollLeft(headerScrollRef.current.scrollLeft);
        }
    };


    return (
        <div className="w-full h-full bg-[#F9FAFB] flex flex-col overflow-hidden">
            {/*hover effect di sini biar improve performance*/}
            <style>{`
                tbody tr:hover {
                    background-color: #F9FAFB;
                }
            `}</style>
            
            {/* Sticky Top Bar */}
            <div className="flex-shrink-0 sticky top-0 z-10 bg-[#F9FAFB]">
                <div className="w-full flex items-center justify-between h-16 px-6 border-b border-[#E5E7EB] bg-white">
                    <h1 className="text-xl font-medium text-[#111827]">Reports</h1>
                    <div
                        className="flex items-center gap-4"
                    >
                        <div className="flex items-center gap-2 px-3 py-2 border border-[#E5E7EB] rounded-md bg-white hover:bg-gray-100">
                            <Calendar size={16} className="text-[#6B7280]" />
                            <PeriodPickerWithQuickOptions
                                selectedPeriod={selectedPeriod}
                                onPeriodSelect={handlePeriodSelect}
                                formatPeriodDisplay={formatPeriodDisplay}
                            />
                        </div>

                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 px-3 py-2 border border-[#E5E7EB] rounded-md bg-white hover:bg-gray-100"
                        >
                            <X size={20} />

                        </button>
                    </div>
                </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-hidden flex flex-col">
                <div className="w-full h-full p-6 flex">
                    <div className="w-full h-full flex flex-col items-start justify-start bg-white rounded-xl overflow-hidden min-h-[calc(100vh-10rem)]">
                        {/* Title Section */}
                        <div className="w-full p-6 pb-6 flex-shrink-0">
                            <div className="text-center">
                                <h2 className="text-lg font-regular text-[#374151] mb-2">
                                    {reportData.organizationName}
                                </h2>
                                <h3 className="text-xl font-regular text-[#1F2937] mb-4">
                                    Salary Statement
                                </h3>
                                {/* Date Range with Navigation */}
                                <div className="flex items-center justify-center gap-3">
                                    <button
                                        onClick={handlePreviousPeriod}
                                        className="p-1 hover:bg-[#F3F4F6] rounded transition-colors"
                                    >
                                        <CaretLeft size={16} className="text-[#6B7280]" />
                                    </button>
                                    <button
                                        onClick={handleNextPeriod}
                                        className="p-1 hover:bg-[#F3F4F6] rounded transition-colors"
                                    >
                                        <CaretRight size={16} className="text-[#6B7280]" />
                                    </button>
                                    <p className="text-sm font-regular text-[#4B5563]">
                                        {formatDateRange(reportData.startDate, reportData.endDate)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Main Table Container */}
                        <div 
                            className="
                            flex flex-col 
                            overflow-hidden 
                            rounded-xl 
                            w-full h-[700px] 
                            bg-white"
                        >

                            {/* Y-scroll div (global)*/}
                            <div
                                ref={mainScrollRef}
                                className="
                                overflow-y-auto overflow-x-hidden 
                                max-h-[700px] scroll-smooth"
                                onScroll={handleScroll}
                            >

                                {/* Sub Main Container => holds two separate sections */}
                                <div
                                    className="
                                    flex min-w-full"
                                >

                                    {/* Left Frozen Section */}
                                    <div
                                        className="
                                        flex-shrink-0 
                                        w-96 
                                        bg-white
                                        relative"
                                    >

                                        {/* Header Wrapper to Stay Sticky */}
                                        <div
                                            className="
                                            min-w-max
                                            flex-shrink-0 
                                            bg-white 
                                            sticky top-0 z-20 
                                            shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
                                        >

                                            <table className="w-full border-separate border-spacing-0">
                                                <thead>
                                                    {/* Header Row 1: */}
                                                    {/* <tr>
                                                            <th
                                                            colSpan={frozenColumns.length}
                                                            className="
                                                            h-12 
                                                            bg-black 
                                                            text-white font-bold text-xs tracking-widest text-left uppercase
                                                            px-4 
                                                            border-b border-[#2a2a2a]"
                                                            >
                                                            EMPLOYEE
                                                            </th>
                                                        </tr> */}

                                                    {/* Header Row 2 */}
                                                    <tr>

                                                        <th
                                                            rowSpan={2}
                                                            className="
                                                            h-28
                                                            w-28
                                                            bg-black 
                                                            text-white font-normal text-sm tracking-widest text-left uppercase
                                                            px-6 
                                                            border-r border-gray-300 border-dashed">
                                                            ID
                                                        </th>

                                                        <th
                                                            rowSpan={2}
                                                            className="
                                                            h-28
                                                            w-44
                                                            bg-black 
                                                            text-white font-normal text-sm tracking-widest text-left uppercase
                                                            px-6 
                                                            border-r border-gray-300 border-dashed">
                                                            NAME
                                                        </th>

                                                    </tr>
                                                </thead>
                                            </table>
                                        </div>

                                        {/* Body Wrapper */}
                                        <table className="w-full border-separate border-spacing-0">
                                            <tbody>
                                                {allLoans.map((row, index) => (
                                                    <tr key={index} className="transition-all duration-150 ease-in-out">
                                                        <td
                                                            className="
                                                            h-[58px]
                                                            w-28
                                                            px-4 py-3 
                                                            text-black text-sm whitespace-nowrap 
                                                            border-b border-r border-gray-300 border-dashed"
                                                        >
                                                            {row.employeeId}
                                                        </td>

                                                        <td
                                                            className="
                                                            h-[58px]
                                                            w-44
                                                            px-4 py-3 
                                                            text-black text-sm whitespace-nowrap 
                                                            border-b border-r border-gray-300 border-dashed"
                                                        >
                                                            {row.employeeName}
                                                        </td>
                                                    </tr>
                                                ))}

                                                {/* Total Amount */}
                                                <tr className="transition-all duration-150 ease-in-out">
                                                    <td
                                                        colSpan={2}
                                                        className="
                                                        h-[58px] 
                                                        px-4 py-3 
                                                        text-black text-sm font-semibold whitespace-nowrap 
                                                        border-b border-r border-gray-300 border-dashed"
                                                    >
                                                        Total Amount
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Right Scrollable Section */}
                                    <div
                                        className="
                                        flex-1 
                                        min-w-0 
                                        bg-white 
                                        flex flex-col
                                        relative"
                                    >
                                        <button
                                            onClick={scrollLeftAction}
                                            className="absolute z-20 bg-gray-200 hover:bg-gray-300 shadow-lg rounded-tl-none rounded-bl-none rounded-lg p-2 px-1 hover:scale-110"
                                            aria-label="Scroll left"
                                            style={{
                                                left: `${scrollLeft}px`,
                                                top: buttonPosition.top,
                                                // transform: 'translateY(-50%)',
                                                pointerEvents: 'auto',
                                                // transition: 'top 0.2s ease-out'
                                            }}
                                        >
                                            <CaretLeftIcon size={20} weight="bold" className="text-black" />
                                        </button>

                                        <button
                                            onClick={scrollRightAction}
                                            className="absolute z-20 bg-gray-200 hover:bg-gray-300 shadow-lg rounded-tr-none rounded-br-none rounded-lg p-2 px-1 hover:scale-110"
                                            aria-label="Scroll right"
                                            style={{
                                                right: `${-scrollLeft}px`,
                                                top: buttonPosition.top,
                                                // transform: 'translateY(-50%)',
                                                pointerEvents: 'auto',
                                                // transition: 'top 0.2s ease-out'
                                            }}
                                        >
                                            <CaretRightIcon size={20} weight="bold" className="text-black" />
                                        </button>
                                    
                                        {/* Header Wrapper 1, to Stay Sticky AND Handle Horizontal Scrolling */}
                                        <div
                                            ref={headerScrollRef}
                                            onScroll={handleHeaderScroll}
                                            // onMouseDown={handleMouseDown}
                                            className="
                                            flex-shrink-0 
                                            bg-[#1a1a1a] 
                                            sticky top-0 z-20 
                                            shadow-[0_2px_8px_rgba(0,0,0,0.3)] 
                                            overflow-x-auto overflow-y-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                                        >

                                            {/* Header Wrapper 2 to Adjust Header Width */}
                                            <div className="min-w-max">
                                                <table /* ref={headerTableRef} */ className="w-full border-separate border-spacing-0">
                                                    <thead>

                                                        {/* First Row - Main Category */}
                                                        <tr>
                                                            {/* <th
                                                                    colSpan={scrollableColumns.length}
                                                                    className="
                                                                    h-12 
                                                                    bg-black 
                                                                    text-white font-bold text-xs tracking-widest text-center uppercase 
                                                                    px-4 
                                                                    border-b border-r border-white"
                                                                >
                                                                    EARNINGS
                                                                </th>

                                                                <th
                                                                    colSpan={scrollableColumns.length}
                                                                    className="
                                                                    h-12 
                                                                    bg-black 
                                                                    text-white font-bold text-xs tracking-widest text-center uppercase 
                                                                    px-4 
                                                                    border-b border-r border-white"
                                                                >
                                                                    EARNINGS
                                                                </th> */}
                                                            {headersForRender.map((header, index) => (
                                                                <th
                                                                    key={index}
                                                                    colSpan={header.colspan}
                                                                    rowSpan={header.rowSpan || 1}
                                                                    className={`
                                                                    h-12
                                                                    w-${header.width || 'auto'}
                                                                    bg-black 
                                                                    text-white font-normal text-sm tracking-widest text-center uppercase 
                                                                    px-4 
                                                                    ${header.hideBorderBottom ? '' : 'border-b'} ${index === headersForRender.length - 1 ? '' : 'border-r'} border-gray-300 border-dashed`}
                                                                >
                                                                    {header.label}
                                                                </th>
                                                            ))}
                                                        </tr>

                                                        {/* Second Row - Sub Headers */}
                                                        <tr>
                                                            {/* {scrollableColumns.map((col, idx) => (
                                                                    <th
                                                                    key={idx}
                                                                    className="
                                                                    h-12
                                                                    w-44 
                                                                    bg-black 
                                                                    text-white font-bold text-xs tracking-widest text-right uppercase 
                                                                    px-4 
                                                                    border-b border-r border-white"
                                                                    >
                                                                    {col.label}
                                                                    </th>
                                                                ))}

                                                                {scrollableColumns.map((col, idx) => (
                                                                    <th
                                                                    key={idx}
                                                                    className="
                                                                    h-12
                                                                    w-44 
                                                                    bg-black 
                                                                    text-white font-bold text-xs tracking-widest text-right uppercase 
                                                                    px-4 
                                                                    border-b border-r border-white"
                                                                    >
                                                                    {col.label}
                                                                    </th>
                                                                ))} */}

                                                            {headersForRender.map((category) =>
                                                                category?.subHeaders?.map((subHeader, index) => (
                                                                    <th
                                                                        key={`${category.label}-${index}`}
                                                                        className="
                                                                        h-16
                                                                        w-44 
                                                                        bg-black 
                                                                        text-white font-normal text-xs tracking-widest text-right uppercase 
                                                                        px-4 
                                                                        border-r border-gray-300 border-dashed"
                                                                    >
                                                                        {subHeader}
                                                                    </th>
                                                                ))
                                                            )}
                                                        </tr>
                                                    </thead>
                                                </table>
                                            </div>
                                        </div>

                                        {/* Body Wrapper 1, to Handle Horizontal Scrolling */}
                                        <div
                                            ref={bodyScrollRef}
                                            onScroll={handleBodyScroll}
                                            className="
                                            flex-1 
                                            overflow-x-auto overflow-y-hidden"
                                        >

                                            {/* Body Wrapper 2 to Adjust Body Width */}
                                            <div className="min-w-max">

                                                <table /* ref={bodyTableRef} */ 
                                                    className="w-full border-separate border-spacing-0"
                                                    onMouseMove={handleTableMouseMove}
                                                >
                                                    <tbody>

                                                        {/* Data */}
                                                        {/* {employeeData.map((row, rowIdx) => (
                                                                <tr key={rowIdx} className="transition-all duration-150 ease-in-out">
                                                                    {scrollableColumns.map((col, colIdx) => (
                                                                    <td
                                                                        key={colIdx}
                                                                        className="
                                                                        h-[58px]
                                                                        w-44 
                                                                        px-4 py-3 
                                                           semibold-black text-right text-sm whitespace-nowrap 
normal-b border-r border-[#2a2agray-300 border-dashed                                                                >
                                                                        {col.type === 'currency'
                                                                        ? formatCurrency(row[col.key])
                                                                        : row[col.key]
                                                                        }
                                                                    </td>
                                                                    ))}

                                                                    {scrollableColumns.map((col, colIdx) => (
                                                                    <td
                                                                        key={colIdx}
                                                                        className="
                                                                        h-[58px]
                                                                        w-44 
                                                                        px-4 py-3 
                                                           semibold-black text-right text-sm whitespace-nowrap 
normal-b border-r border-[#2a2agray-300 border-dashed                                                                >
                                                                        {col.type === 'currency'
                                                                        ? formatCurrency(row[col.key])
                                                                        : row[col.key]
                                                                        }
                                                                    </td>
                                                                    ))}
                                                                </tr>
                                                                ))} */}

                                                        {allLoans.map((row, index) => (
                                                            <tr key={index} className="transition-all duration-150 ease-in-out">

                                                                {/* Dynamic Earnings */}
                                                                {earningTypes.map((type, idx) => (
                                                                    <td key={idx} 
                                                                    className="
                                                                    h-[58px]
                                                                    w-44 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap 
                                                                    border-b border-r border-gray-300 border-dashed">
                                                                        {formatCurrency(row.earnings?.[type] || 0)}
                                                                    </td>
                                                                ))}

                                                                {/* Gross Pay */}
                                                                <td className="
                                                                    h-[58px]
                                                                    w-44 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap 
                                                                    border-b border-r border-gray-300 border-dashed">
                                                                    {formatCurrency(row.grossPay)}
                                                                </td>

                                                                {/* Reimbursements */}
                                                                {reimbursementsHeaderLabels.map((label, idx) => (
                                                                    <td key={`reimb-${idx}`} className="
                                                                    h-[58px]
                                                                    w-44 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap 
                                                                    border-b border-r border-gray-300 border-dashed">
                                                                        {formatCurrency(getAmountByLabel(row.reimbursementsList, label))}
                                                                    </td>
                                                                ))}

                                                                {/* Benefits - 3 columns: Employee Contribution, Employer Contribution, Admin Fees */}
                                                                <td className="
                                                                    h-[58px]
                                                                    w-44 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap 
                                                                    border-b border-r border-gray-300 border-dashed">
                                                                    {formatCurrency(row.benefitsList?.find(b => b.label === "Employee Contribution")?.amount || 0)}
                                                                </td>
                                                                <td className="
                                                                    h-[58px]
                                                                    w-44 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap 
                                                                    border-b border-r border-gray-300 border-dashed">
                                                                    {formatCurrency(row.benefitsList?.find(b => b.label === "Employer Contribution")?.amount || 0)}
                                                                </td>
                                                                <td className="
                                                                    h-[58px]
                                                                    w-44 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap 
                                                                    border-b border-r border-gray-300 border-dashed">
                                                                    {formatCurrency(row.benefitsList?.find(b => b.label === "Admin Fees")?.amount || 0)}
                                                                </td>

                                                                {/* Deductions */}
                                                                {deductionsHeaderLabels.map((label, idx) => (
                                                                    <td key={`ded-${idx}`} className="
                                                                    h-[58px]
                                                                    w-44 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap 
                                                                    border-b border-r border-gray-300 border-dashed">
                                                                        {formatCurrency(getAmountByLabel(row.deductionsList, label))}
                                                                    </td>
                                                                ))}

                                                                {/* Net Pay */}
                                                                <td className="
                                                                    h-[58px]
                                                                    w-44 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap 
                                                                    border-b border-r border-gray-300 border-dashed">
                                                                    {formatCurrency(row.netPay)}
                                                                </td>
                                                            </tr>
                                                        ))}

                                                        {/* Total Amount Row */}
                                                        <tr className="transition-all duration-150 ease-in-out">
                                                            {/* {scrollableColumns.map((col, idx) => (
                                                                    <td
                                                                    key={idx}
                                                                    className="
                                                                    h-[58px] 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap fosemibold-normal 
                                                                    border-b border-r bordgray-300 border-dashed]"
                                                                    >
                                                                    {col.type === 'currency' ? formatCurrency(totals[col.key]) : ''}
                                                                    </td>
                                                                ))}

                                                                {scrollableColumns.map((col, idx) => (
                                                                    <td
                                                                    key={idx}
                                                                    className="
                                                                    h-[58px] 
                                                                    px-4 py-3 
                                                                    text-black text-right text-sm whitespace-nowrap fosemibold-normal 
                                                                    border-b border-r bordgray-300 border-dashed]"
                                                                    >
                                                                    {col.type === 'currency' ? formatCurrency(totals[col.key]) : ''}
                                                                    </td>
                                                                ))} */}

                                                            {/* Dynamic Earnings Totals */}
                                                            {earningTypes.map((type, idx) => (
                                                                <td key={idx} className="
                                                                h-[58px] 
                                                                px-4 py-3 
                                                                text-black text-right text-sm whitespace-nowrap font-semibold 
                                                                border-b border-r border-gray-300 border-dashed">
                                                                    {formatCurrency(totals.earnings?.[type] || 0)}
                                                                </td>
                                                            ))}

                                                            {/* Gross Pay Total */}
                                                            <td className="
                                                                h-[58px] 
                                                                px-4 py-3 
                                                                text-black text-right text-sm whitespace-nowrap font-semibold 
                                                                border-b border-r border-gray-300 border-dashed">
                                                                {formatCurrency(totals.grossPay)}
                                                            </td>

                                                            {/* Reimbursements Totals */}
                                                            {reimbursementsHeaderLabels.map((label, idx) => (
                                                                <td key={`reimb-total-${idx}`} className="
                                                                h-[58px] 
                                                                px-4 py-3 
                                                                text-black text-right text-sm whitespace-nowrap font-semibold 
                                                                border-b border-r border-gray-300 border-dashed">
                                                                    {formatCurrency(allLoans.reduce((sum, row) => sum + getAmountByLabel(row.reimbursementsList, label), 0))}
                                                                </td>
                                                            ))}

                                                            {/* Benefits Totals - 3 columns */}
                                                            <td className="
                                                                h-[58px] 
                                                                px-4 py-3 
                                                                text-black text-right text-sm whitespace-nowrap font-semibold 
                                                                border-b border-r border-gray-300 border-dashed">
                                                                {formatCurrency(allLoans.reduce((sum, row) => sum + (row.benefitsList?.find(b => b.label === "Employee Contribution")?.amount || 0), 0))}
                                                            </td>
                                                            <td className="
                                                                h-[58px] 
                                                                px-4 py-3 
                                                                text-black text-right text-sm whitespace-nowrap font-semibold 
                                                                border-b border-r border-gray-300 border-dashed">
                                                                {formatCurrency(allLoans.reduce((sum, row) => sum + (row.benefitsList?.find(b => b.label === "Employer Contribution")?.amount || 0), 0))}
                                                            </td>
                                                            <td className="
                                                                h-[58px] 
                                                                px-4 py-3 
                                                                text-black text-right text-sm whitespace-nowrap font-semibold 
                                                                border-b border-r border-gray-300 border-dashed">
                                                                {formatCurrency(allLoans.reduce((sum, row) => sum + (row.benefitsList?.find(b => b.label === "Admin Fees")?.amount || 0), 0))}
                                                            </td>

                                                            {/* Deductions Totals */}
                                                            {deductionsHeaderLabels.map((label, idx) => (
                                                                <td key={`ded-total-${idx}`} className="
                                                                h-[58px] 
                                                                px-4 py-3 
                                                                text-black text-right text-sm whitespace-nowrap font-semibold 
                                                                border-b border-r border-gray-300 border-dashed">
                                                                    {formatCurrency(allLoans.reduce((sum, row) => sum + getAmountByLabel(row.deductionsList, label), 0))}
                                                                </td>
                                                            ))}

                                                            {/* Net Pay Total */}
                                                            <td className="
                                                                h-[58px] 
                                                                px-4 py-3 
                                                                text-black text-right text-sm whitespace-nowrap font-semibold 
                                                                border-b border-r border-gray-300 border-dashed">
                                                                {formatCurrency(totals.netPay)}
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SalaryStatement;
