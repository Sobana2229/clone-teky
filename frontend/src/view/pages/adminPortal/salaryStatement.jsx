import { useState, useEffect, useRef } from "react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

function SalaryStatement() {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5; // Example: 5 items per page

    // Mock data - replace with actual API call
    const [reportData, setReportData] = useState({
        organizationName: "Emaar 4",
        loans: [
            {
                id: 1,
                employeeId: "TEK232",
                employeeName: "Mubeen",
                // Earnings
                basic: 40000.0,
                houseRentAllowance: 8000.0,
                conveyanceAllowance: 5000.0,
                transportAllowance: 0.0,
                transportAllowancePercent: 4000.0,
                onSiteAllowance: 0.0,
                telephoneAllowancePercent: 400.0,
                fixedAllowance: 5025.0,
                unclaimedVehicleMaintenanceReimbursement: 6000.0,
                unclaimedDress: 500.0,
                // Reimbursements
                fuelReimbursement: 0.0,
                vehicleMaintenanceReimbursement: 0.0,
                laptop: 0.0,
                dress: 0.0,
                // Benefits
                epfContribution: 4800.0,
                // Taxes
                taxOnIncome: 0.0,
                surcharge: 0.0,
                cess: 0.0,
                totalIncomeTax: 0.0,
                professionalTax: 0.0,
                // Deductions
                gold: 0.0,
                business: 2500.0,
                // Gross Pay & Net Pay
                grossPay: 68925.0,
                netPay: 61625.0,
            },
            {
                id: 2,
                employeeId: "7564646",
                employeeName: "Vabik",
                // Earnings
                basic: 83334.0,
                houseRentAllowance: 41667.0,
                conveyanceAllowance: 0.0,
                transportAllowance: 1600.0,
                transportAllowancePercent: 0.0,
                onSiteAllowance: 16667.0,
                telephoneAllowancePercent: 0.0,
                fixedAllowance: 12907.0,
                unclaimedVehicleMaintenanceReimbursement: 0.0,
                unclaimedDress: 0.0,
                // Reimbursements
                fuelReimbursement: 0.0,
                vehicleMaintenanceReimbursement: 0.0,
                laptop: 0.0,
                dress: 0.0,
                // Benefits
                epfContribution: 10000.0,
                // Taxes
                taxOnIncome: 10322.0,
                surcharge: 0.0,
                cess: 413.0,
                totalIncomeTax: 10735.0,
                professionalTax: 0.0,
                // Deductions
                gold: 3500.0,
                business: 1000.0,
                // Gross Pay & Net Pay
                grossPay: 156175.0,
                netPay: 130840.0,
            },
            {
                id: 3,
                employeeId: "TEK234",
                employeeName: "Ijlal Alim",
                // Earnings
                basic: 50000.0,
                houseRentAllowance: 15000.0,
                conveyanceAllowance: 0.0,
                transportAllowance: 1600.0,
                transportAllowancePercent: 0.0,
                onSiteAllowance: 5000.0,
                telephoneAllowancePercent: 1500.0,
                fixedAllowance: 7075.0,
                unclaimedVehicleMaintenanceReimbursement: 6000.0,
                unclaimedDress: 500.0,
                // Reimbursements
                fuelReimbursement: 0.0,
                vehicleMaintenanceReimbursement: 0.0,
                laptop: 0.0,
                dress: 0.0,
                // Benefits
                epfContribution: 6000.0,
                // Taxes
                taxOnIncome: 0.0,
                surcharge: 0.0,
                cess: 0.0,
                totalIncomeTax: 0.0,
                professionalTax: 0.0,
                // Deductions
                gold: 0.0,
                business: 0.0,
                // Gross Pay & Net Pay
                grossPay: 86675.0,
                netPay: 80675.0,
            },
            {
                id: 4,
                employeeId: "46575654",
                employeeName: "Vabik",
                // Earnings
                basic: 42.0,
                houseRentAllowance: 21.0,
                conveyanceAllowance: 0.0,
                transportAllowance: 0.0,
                transportAllowancePercent: 0.0,
                onSiteAllowance: 0.0,
                telephoneAllowancePercent: 0.0,
                fixedAllowance: 5.0,
                unclaimedVehicleMaintenanceReimbursement: 0.0,
                unclaimedDress: 0.0,
                // Reimbursements
                fuelReimbursement: 0.0,
                vehicleMaintenanceReimbursement: 0.0,
                laptop: 0.0,
                dress: 0.0,
                // Benefits
                epfContribution: 7.0,
                // Taxes
                taxOnIncome: 0.0,
                surcharge: 0.0,
                cess: 0.0,
                totalIncomeTax: 0.0,
                professionalTax: 0.0,
                // Deductions
                gold: 0.0,
                business: 0.0,
                // Gross Pay & Net Pay
                grossPay: 76.0,
                netPay: 69.0,
            },
        ],
    });

    useEffect(() => {
        // TODO: Fetch data from API
        // const fetchReportData = async () => {
        //   const access_token = localStorage.getItem("accessToken");
        //   // API call here
        // };
        // fetchReportData();
    }, []);

    // Pagination logic
    const totalPages = Math.ceil(reportData.loans.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedLoans = reportData.loans.slice(startIndex, endIndex);

    // Calculate totals for all columns
    const calculateTotals = () => {
        return paginatedLoans.reduce((totals, row) => {
            return {
                basic: totals.basic + row.basic,
                houseRentAllowance: totals.houseRentAllowance + row.houseRentAllowance,
                conveyanceAllowance: totals.conveyanceAllowance + row.conveyanceAllowance,
                transportAllowance: totals.transportAllowance + row.transportAllowance,
                transportAllowancePercent: totals.transportAllowancePercent + row.transportAllowancePercent,
                onSiteAllowance: totals.onSiteAllowance + row.onSiteAllowance,
                telephoneAllowancePercent: totals.telephoneAllowancePercent + row.telephoneAllowancePercent,
                fixedAllowance: totals.fixedAllowance + row.fixedAllowance,
                unclaimedVehicleMaintenanceReimbursement: totals.unclaimedVehicleMaintenanceReimbursement + row.unclaimedVehicleMaintenanceReimbursement,
                unclaimedDress: totals.unclaimedDress + row.unclaimedDress,
                grossPay: totals.grossPay + row.grossPay,
                fuelReimbursement: totals.fuelReimbursement + row.fuelReimbursement,
                vehicleMaintenanceReimbursement: totals.vehicleMaintenanceReimbursement + row.vehicleMaintenanceReimbursement,
                laptop: totals.laptop + row.laptop,
                dress: totals.dress + row.dress,
                epfContribution: totals.epfContribution + row.epfContribution,
                taxOnIncome: totals.taxOnIncome + row.taxOnIncome,
                surcharge: totals.surcharge + row.surcharge,
                cess: totals.cess + row.cess,
                totalIncomeTax: totals.totalIncomeTax + row.totalIncomeTax,
                professionalTax: totals.professionalTax + row.professionalTax,
                gold: totals.gold + row.gold,
                business: totals.business + row.business,
                netPay: totals.netPay + row.netPay,
            };
        }, {
            basic: 0,
            houseRentAllowance: 0,
            conveyanceAllowance: 0,
            transportAllowance: 0,
            transportAllowancePercent: 0,
            onSiteAllowance: 0,
            telephoneAllowancePercent: 0,
            fixedAllowance: 0,
            unclaimedVehicleMaintenanceReimbursement: 0,
            unclaimedDress: 0,
            grossPay: 0,
            fuelReimbursement: 0,
            vehicleMaintenanceReimbursement: 0,
            laptop: 0,
            dress: 0,
            epfContribution: 0,
            taxOnIncome: 0,
            surcharge: 0,
            cess: 0,
            totalIncomeTax: 0,
            professionalTax: 0,
            gold: 0,
            business: 0,
            netPay: 0,
        });
    };

    const totals = calculateTotals();

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const formatCurrency = (value) => {
        if (!value && value !== 0) return "$0.00";
        const numValue = typeof value === "string" ? parseFloat(value) : value;
        return `$${numValue.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    // Left table headers
    const leftHeaders = ["ID", "NAME"];

    // Right table headers with structure for multi-row
    const rightHeaders = [
        { 
            label: "EARNINGS", 
            colspan: 10, 
            subHeaders: [
                "BASIC",
                "HOUSE RENT ALLOWANCE",
                "CONVEYANCE ALLOWANCE",
                "TRANSPORT ALLOWANCE",
                "TRANSPORT ALLOWANCE %",
                "ON SITE ALLOWANCE",
                "TELEPHONE ALLOWANCE %",
                "FIXED ALLOWANCE",
                "UNCLAIMED VEHICLE MAINTENANCE REIMBURSEMENT",
                "UNCLAIMED DRESS"
            ]
        },
        { 
            label: "GROSS PAY", 
            colspan: 1,
            rowSpan: 2, 
            // subHeaders: [
            //     ""
            // ]
        },
        { 
            label: "REIMBURSEMENTS", 
            colspan: 4, 
            subHeaders: [
                "FUEL REIMBURSEMENT",
                "VEHICLE MAINTENANCE REIMBURSEMENT",
                "LAPTOP",
                "DRESS"
            ]
        },
        { 
            label: "BENEFITS", 
            colspan: 1, 
            subHeaders: [
                "EPF CONTRIBUTION"
            ]
        },
        { 
            label: "TAXES", 
            colspan: 5, 
            subHeaders: [
                "TAX ON INCOME",
                "SURCHARGE",
                "CESS",
                "TOTAL INCOME TAX",
                "PROFESSIONAL TAX"
            ]
        },
        { 
            label: "DEDUCTIONS", 
            colspan: 2, 
            subHeaders: [
                "GOLD",
                "BUSINESS"
            ]
        },
        { 
            label: "NET PAY", 
            colspan: 1, 
            rowSpan: 2,
            // subHeaders: [
            //     ""
            // ]
        }
    ];

    /* for movable table */
    const [scrollLeft, setScrollLeft] = useState(0);
    const rightTableRef = useRef(null);
    const [buttonPosition, setButtonPosition] = useState({ top: '50%' });

    const scrollLeftAction = () => {
        if (rightTableRef.current) {
            const scrollAmount = rightTableRef.current.clientWidth * 0.12;
            rightTableRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        }
    };

    const scrollRightAction = () => {
        if (rightTableRef.current) {
            const scrollAmount = rightTableRef.current.clientWidth * 0.12;
            rightTableRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    const handleScroll = () => {
        if (rightTableRef.current) {
            setScrollLeft(rightTableRef.current.scrollLeft);
        }
    };

    const handleRowMouseEnter = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const containerRect = rightTableRef.current.getBoundingClientRect();
        const relativeTop = rect.top - containerRect.top + rect.height / 2;
        setButtonPosition({ top: `${relativeTop}px` });
    };

    return (
        <div className="w-full h-full bg-[#F9FAFB] flex flex-col overflow-hidden">
            {/* Sticky Top Bar */}
            <div className="flex-shrink-0 sticky top-0 z-10 bg-[#F9FAFB]">
                <div className="w-full flex items-center justify-between h-16 px-6 border-b border-[#E5E7EB] bg-white">
                    <h1 className="text-xl font-medium text-[#111827]">Reports</h1>
                </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto flex flex-col">
                <div className="w-full p-6 flex-1 flex">
                    <div className="w-full flex-1 flex flex-col items-start justify-start bg-white rounded-xl overflow-hidden min-h-[calc(100vh-10rem)]">
                        {/* Title Section */}
                        <div className="w-full p-6 pb-6 flex-shrink-0">
                            <div className="text-center mb-6">
                                <h2 className="text-lg font-regular text-[#374151] mb-2">
                                    {reportData.organizationName}
                                </h2>
                                <h3 className="text-xl font-regular text-[#1F2937]">
                                    Salary Statement
                                </h3>
                            </div>
                        </div>
                        
                        {/* Moveable Table */}
                        <div className="max-h-full h-full w-full flex-grow">
                            <div className="flex min-h-full">
                                {/* Left Table - Fixed */}
                                <div className="flex-shrink-0 w-[300px]">
                                    <table className="border-collapse w-full">
                                        {/* Left Headers */}
                                        <thead 
                                            className="bg-black h-28"
                                        >
                                            <tr>
                                                <th 
                                                    rowSpan={2}
                                                    className="px-6 text-left text-sm font-semibold text-white min-w-[100px] align-middle" 
                                                >
                                                    {leftHeaders[0]}
                                                </th>
                                                <th 
                                                    rowSpan={2}
                                                    className="px-6 text-left text-sm font-semibold text-white min-w-[150px] align-middle border-r border-gray-400" 
                                                >
                                                    {leftHeaders[1]}
                                                </th>
                                            </tr>
                                            {/* gatau pak mesti nambahin ini biar panjangnya sama awkakw */}
                                            <tr className="border-b border-gray-700 h-32"></tr>

                                        </thead>

                                        <tbody className="bg-white">
                                            {paginatedLoans.map((row, index) => (
                                                <tr 
                                                    key={index} 
                                                    className="border-b border-gray-200 border-dashed hover:bg-gray-50 transition-colors" 
                                                    style={{ height: '60px' }}
                                                >
                                                    <td className="px-6 text-sm text-gray-700 align-middle">
                                                        {row.employeeId}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-700 align-middle border-r border-gray-200 border-dashed">
                                                        {row.employeeName}
                                                    </td>
                                                </tr>
                                            ))}
                                            
                                            {/* Total Amount Row */}
                                            <tr 
                                                className="border-t border-b border-gray-200 border-dashed" 
                                                style={{ height: '60px' }}
                                            >
                                                <td 
                                                    colSpan={2}
                                                    className="px-6 text-sm font-semibold text-gray-900 align-middle border-r border-gray-200 border-dashed"
                                                >
                                                    Total Amount
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* Right Table - Scrollable Horizontally */}
                                <div
                                    ref={rightTableRef}
                                    onScroll={handleScroll}
                                    className="flex-1 overflow-x-auto relative"
                                >
                                    {/* Left Scroll Button */}
                                    <button
                                        onClick={scrollLeftAction}
                                        className="absolute z-20 bg-white hover:bg-[#f7faff] shadow-lg rounded-lg p-2 transition-all hover:scale-110"
                                        aria-label="Scroll left"
                                        style={{
                                            left: `${scrollLeft + 8}px`,
                                            top: buttonPosition.top,
                                            transform: 'translateY(-50%)',
                                            pointerEvents: 'auto',
                                            transition: 'top 0.2s ease-out'
                                        }}
                                    >
                                        <CaretLeftIcon size={20} weight="bold" className="text-[#4A9EFF]" />
                                    </button>

                                    {/* Right Scroll Button */}
                                    <button
                                        onClick={scrollRightAction}
                                        className="absolute z-20 bg-white hover:bg-[#f7faff] shadow-lg rounded-lg p-2 transition-all hover:scale-110"
                                        aria-label="Scroll right"
                                        style={{
                                            right: `${-scrollLeft + 8}px`,
                                            top: buttonPosition.top,
                                            transform: 'translateY(-50%)',
                                            pointerEvents: 'auto',
                                            transition: 'top 0.2s ease-out'
                                        }}
                                    >
                                        <CaretRightIcon size={20} weight="bold" className="text-[#4A9EFF]" />
                                    </button>

                                    <table className="border-collapse min-w-full">
                                        <thead 
                                            className="bg-black h-28"
                                        >
                                            {/* First Row - Main Category */}
                                            <tr>
                                                {rightHeaders.map((header, index) => (
                                                    <th
                                                        key={index}
                                                        colSpan={header.colspan}
                                                        rowSpan={header.rowSpan || 1}
                                                        className="px-6 h-12 min-w-36 text-center text-sm font-semibold text-white border-b border-r border-gray-200 border-dashed last:border-r-0"
                                                       
                                                    >
                                                        {header.label}
                                                    </th>
                                                ))}
                                            </tr>
                                            {/* Second Row - Sub Headers */}
                                            <tr className="border-b border-gray-700">
                                                {rightHeaders.map((category) => 
                                                    category?.subHeaders?.map((subHeader, index) => (
                                                        <th
                                                            key={`${category.label}-${index}`}
                                                            className="px-6 h-20 text-center text-sm font-semibold text-white min-w-[200px] border-r border-gray-200 border-dashed"
                                                        >
                                                            {subHeader}
                                                        </th>
                                                    ))
                                                )}
                                            </tr>
                                        </thead>

                                        <tbody className="bg-white">
                                            {paginatedLoans.map((row, index) => (
                                                <tr 
                                                    key={index} 
                                                    className="border-b border-gray-200 border-dashed hover:bg-gray-50 transition-colors" 
                                                    style={{ height: '60px' }}
                                                    onMouseEnter={handleRowMouseEnter}
                                                >
                                                    {/* Earnings */}
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.basic)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.houseRentAllowance)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.conveyanceAllowance)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.transportAllowance)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.transportAllowancePercent)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.onSiteAllowance)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.telephoneAllowancePercent)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.fixedAllowance)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.unclaimedVehicleMaintenanceReimbursement)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.unclaimedDress)}
                                                    </td>

                                                    {/* Gross Pay */}
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.grossPay)}
                                                    </td>
                                                    
                                                    {/* Reimbursements */}
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.fuelReimbursement)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.vehicleMaintenanceReimbursement)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.laptop)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.dress)}
                                                    </td>
                                                    
                                                    {/* Benefits */}
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.epfContribution)}
                                                    </td>
                                                    
                                                    {/* Taxes */}
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.taxOnIncome)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.surcharge)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.cess)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.totalIncomeTax)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.professionalTax)}
                                                    </td>
                                                    
                                                    {/* Deductions */}
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.gold)}
                                                    </td>
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.business)}
                                                    </td>
                                                    
                                                    {/* Net Pay */}
                                                    <td className="px-6 text-sm text-gray-900 text-right align-middle">
                                                        {formatCurrency(row.netPay)}
                                                    </td>
                                                </tr>
                                            ))}

                                            {/* Total Amount Row */}
                                            <tr 
                                                className="border-t-2 border-b border-gray-200 border-dashed" 
                                                style={{ height: '60px' }}
                                            >
                                                {/* Earnings Totals */}
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.basic)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.houseRentAllowance)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.conveyanceAllowance)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.transportAllowance)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.transportAllowancePercent)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.onSiteAllowance)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.telephoneAllowancePercent)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.fixedAllowance)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.unclaimedVehicleMaintenanceReimbursement)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.unclaimedDress)}
                                                </td>

                                                {/* Gross Pay Total */}
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.grossPay)}
                                                </td>

                                                {/* Reimbursements Totals */}
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.fuelReimbursement)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.vehicleMaintenanceReimbursement)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.laptop)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.dress)}
                                                </td>

                                                {/* Benefits Total */}
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.epfContribution)}
                                                </td>

                                                {/* Taxes Totals */}
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.taxOnIncome)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.surcharge)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.cess)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.totalIncomeTax)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.professionalTax)}
                                                </td>

                                                {/* Deductions Totals */}
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.gold)}
                                                </td>
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
                                                    {formatCurrency(totals.business)}
                                                </td>

                                                {/* Net Pay Total */}
                                                <td className="px-6 text-sm font-semibold text-gray-900 text-right align-middle">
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
    );
}

export default SalaryStatement;