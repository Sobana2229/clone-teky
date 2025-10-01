import { useState, useEffect } from "react";
import dayjs from "dayjs";
import ElegantTemplate from "../../pdfTamplates/regularPayslips/elegantTemplate";
import authStoreManagements from "../../../../store/tdPayroll/auth";
import employeeStoreManagements from "../../../../store/tdPayroll/employee";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const PayslipEmployeePortalDetail = ({ data, monthActive, handleCancel }) => {
    const [selectedMonth, setSelectedMonth] = useState(monthActive);
    const { fetchEmployeePersonalDetail, dataEmployeePersonalDetail } = employeeStoreManagements();
    const [downloading, setDownloading] = useState(false);
    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        fetchEmployeePersonalDetail(access_token, null, "employee-portal");
    }, []);

    useEffect(() => {
        setSelectedMonth(monthActive);
    }, [monthActive]);

    // Filter data to get the selected month details
    const getCurrentMonthData = () => {
        return data.find(item => item.month === selectedMonth.month) || selectedMonth;
    };

    const currentData = getCurrentMonthData();

    // Calculate earnings breakdown
    const earningsData = [
        { label: "Basic", amount: Math.round(currentData.grossPay * 0.5) },
        { label: "House Rent Allowance", amount: Math.round(currentData.grossPay * 0.15) },
        { label: "Transport Allowance", amount: Math.round(currentData.grossPay * 0.08) },
        { label: "On Site", amount: Math.round(currentData.grossPay * 0.06) },
        { label: "Telephone Allowance", amount: Math.round(currentData.grossPay * 0.02) },
        { label: "Fixed Allowance", amount: Math.round(currentData.grossPay * 0.19) },
        { label: "Unclaimed Vehicle Maintenance Reimbursement", amount: currentData.reimbursements },
        { label: "Unclaimed Dress", amount: 0 }
    ];

    const deductionsData = [
        { label: "Business", amount: Math.round(currentData.deductions * 0.3) },
        { label: "EPF Contribution", amount: Math.round(currentData.deductions * 0.7) }
    ];

    const totalEarnings = earningsData.reduce((sum, item) => sum + item.amount, 0);
    const totalDeductions = deductionsData.reduce((sum, item) => sum + item.amount, 0);
    const [pdfMode, setPdfMode] = useState(false);

    const handlePdfModeToggle = () => {
        setPdfMode(!pdfMode);
    };

    const handleDownloadPayslip = async () => {
        setDownloading(true);
        try {
            // Find the ElegantTemplate component element
            const payslipElement = document.querySelector('[data-payslip-content]');
            
            if (!payslipElement) {
                alert("Payslip content not found!");
                return;
            }

            // Capture the component as canvas
            const canvas = await html2canvas(payslipElement, {
                scale: 2, // Higher quality
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                width: payslipElement.scrollWidth,
                height: payslipElement.scrollHeight,
            });

            // Create PDF
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            // Calculate dimensions to fit A4
            const imgWidth = 210; // A4 width in mm
            const pageHeight = 295; // A4 height in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;

            let position = 0;

            // Add first page
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            // Add additional pages if needed
            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            // Generate filename
            const employeeName = mappedEmployee.fullName.replace(/\s+/g, '_');
            const monthName = selectedMonth.month.replace(/\s+/g, '_');
            const fileName = `Payslip_${monthName}_${employeeName}.pdf`;

            // Download the PDF
            pdf.save(fileName);
        } catch (error) {
            alert("Failed to download payslip. Please try again.");
        } finally {
            setDownloading(false);
        }
    };

    const handlePrintPayslip = () => {
        console.log("Print Payslip clicked for:", selectedMonth.month);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const convertToWords = (amount) => {
        return "Indian Rupee " + Math.floor(amount).toLocaleString() + " Only";
    };

    const mapEmployeePersonalDetail = (detail) => {
        const emp = detail?.Employee ?? {};
        const org = detail?.Organization ?? {};
        
        // Helper function to format address
        const formatAddress = (addressLine1, addressLine2, district, country, postcode) => {
            const parts = [addressLine1, addressLine2, district, country, postcode].filter(Boolean);
            return parts.length > 0 ? parts.join(", ") : "-";
        };
        
        // Helper function to format organization address
        const formatOrgAddress = (org) => {
            const parts = [
                org?.addressLine1,
                org?.addressLine2,
                org?.addressLine3,
                org?.City?.name,
                org?.State?.name,
                org?.Country?.name,
                org?.postalCode
            ].filter(Boolean);
            return parts.length > 0 ? parts.join(", ") : "-";
        };
        
        return {
            // Basic Employee Info
            fullName: [emp?.firstName, emp?.middleName, emp?.lastName].filter(Boolean).join(" ") 
                    || detail?.nickname 
                    || "-",
            employeeId: emp?.employeeId || detail?.employeeUuid || "-",
            designation: emp?.Designation?.name || detail?.systemRole || "-",
            department: emp?.Departement?.name || "-",
            joinDate: emp?.joinDate || "",
            email: emp?.email || detail?.personalEmail || "-",
            phoneNumber: emp?.phoneNumber || detail?.personalMobile || "-",
            gender: emp?.gender || "-",
            
            // Personal Details
            dateOfBirth: detail?.dateOfBirth || "-",
            age: detail?.age || "-",
            maritalStatus: detail?.maritalStatus || "-",
            bloodGroup: detail?.bloodGroup || "-",
            
            // Address Information
            presentAddress: formatAddress(
                detail?.presentAddressLine1,
                detail?.presentAddressLine2,
                detail?.presentDistrict,
                detail?.presentCountry,
                detail?.presentPostcode
            ),
            permanentAddress: formatAddress(
                detail?.permanentAddressLine1,
                detail?.permanentAddressLine2,
                detail?.permanentDistrict,
                detail?.permanentCountry,
                detail?.permanentPostcode
            ),
            workAddress: formatOrgAddress(org),
            
            // Banking Details
            bankName: detail?.bankName || "-",
            bankBranch: detail?.bankBranch || "-",
            accountNumber: detail?.accountNumber || "-",
            bankAccountHolder: detail?.bankAccountHolder || "-",
            
            // Statutory Details
            pfNumber: detail?.tapNo || "-",
            uan: detail?.scpNo || "-",
            pan: detail?.idNumber || "-",
            esiNumber: detail?.spkNo || "-",
            
            // Employment Details
            employmentType: detail?.EmploymentType?.name || "-",
            employeeStatus: detail?.employeeStatus || "-",
            citizenshipCategory: detail?.citizenshipCategory || "-",
            
            // Emergency Contact
            emergencyContactName: detail?.emergencyContactName || "-",
            emergencyContactMobile: detail?.emergencyContactMobile || "-",
            
            // Work Location
            workLocation: org?.addressLine1 || "-"
        };
    };

    // Simple SVG Donut Chart Component
    const DonutChart = ({ takeHome, deductions, total }) => {
        const size = 120;
        const strokeWidth = 12;
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        
        const deductionPercent = total > 0 ? (deductions / total) * 100 : 0;
        const takeHomePercent = total > 0 ? (takeHome / total) * 100 : 100;
        
        const deductionStrokeDasharray = `${(deductionPercent / 100) * circumference} ${circumference}`;
        const takeHomeStrokeDasharray = `${(takeHomePercent / 100) * circumference} ${circumference}`;
        const takeHomeStrokeDashoffset = -((deductionPercent / 100) * circumference);

        return (
            <div className="relative">
                <svg width={size} height={size} className="transform -rotate-90">
                    {/* Background circle */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#f3f4f6"
                        strokeWidth={strokeWidth}
                        fill="transparent"
                    />
                    
                    {/* Deductions arc (red) */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#ef4444"
                        strokeWidth={strokeWidth}
                        fill="transparent"
                        strokeDasharray={deductionStrokeDasharray}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-in-out"
                    />
                    
                    {/* Take home arc (green) */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#10b981"
                        strokeWidth={strokeWidth}
                        fill="transparent"
                        strokeDasharray={takeHomeStrokeDasharray}
                        strokeDashoffset={takeHomeStrokeDashoffset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-in-out"
                    />
                </svg>
                
                {/* Center text */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                        <div className="text-xs text-gray-600 font-medium">Take Home</div>
                        <div className="text-sm font-bold text-gray-800">
                            {formatCurrency(takeHome)}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const mappedEmployee = mapEmployeePersonalDetail(dataEmployeePersonalDetail);
    return (
        <div className="w-full min-h-screen flex">
            {/* Left Sidebar - Month List */}
            <div className="w-64 bg-white shadow-lg">
                <div className="p-4 border-b">
                    <h3 className="text-lg font-semibold text-gray-800">Monthly Payslips</h3>
                </div>
                <div className="overflow-y-auto max-h-screen">
                    {data.map((item, index) => (
                        <div
                            key={index}
                            onClick={() => setSelectedMonth(item)}
                            className={`p-4 border-b cursor-pointer transition-colors duration-200 hover:bg-blue-50 ${
                                selectedMonth.month === item.month
                                    ? 'bg-blue-100 border-r-4 border-r-blue-500'
                                    : 'hover:bg-gray-50'
                            }`}
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-gray-800">{item.month}</p>
                                    <p className="text-sm text-gray-500">
                                        Take Home: {formatCurrency(item.takeHome)}
                                    </p>
                                </div>
                                {item.hasPayslip && (
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content - Payslip Details */}
            <div className="flex-1 p-6">
                <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg">
                    {/* Header with Donut Chart */}
                    <div className="border-b p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <div className="w-full flex items-center justify-between">
                                    <h1 className="text-2xl font-bold text-gray-800 mb-4">
                                        Payslip for {selectedMonth.month}
                                    </h1>
                                    <button onClick={handleCancel} className="font-bold text-lg">X</button>
                                </div>
                                
                                <div className="flex items-center space-x-8">
                                    {/* Donut Chart */}
                                    <DonutChart 
                                        takeHome={currentData.takeHome}
                                        deductions={totalDeductions}
                                        total={totalEarnings}
                                    />
                                    
                                    {/* Stats */}
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-3">
                                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                            <span className="text-lg font-semibold text-green-600">
                                                Take Home: {formatCurrency(currentData.takeHome)}
                                            </span>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 mb-4">
                                            <div className="bg-red-50 p-3 rounded-lg border border-red-200">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                                    <span className="text-sm text-red-700 font-medium">Deductions</span>
                                                </div>
                                                <p className="text-lg font-bold text-red-600 mt-1">
                                                    {formatCurrency(totalDeductions)}
                                                </p>
                                            </div>
                                            
                                            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                                    <span className="text-sm text-green-700 font-medium">Gross Pay</span>
                                                </div>
                                                <p className="text-lg font-bold text-green-600 mt-1">
                                                    {formatCurrency(totalEarnings)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Action Buttons */}
                                    <div className="flex flex-col space-y-2">
                                        <button
                                            onClick={handleDownloadPayslip}
                                            disabled={downloading}
                                            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                                                downloading 
                                                    ? 'bg-gray-400 cursor-not-allowed' 
                                                    : 'bg-blue-600 hover:bg-blue-700'
                                            } text-white`}
                                        >
                                            <span>{downloading ? '⏳' : '📥'}</span>
                                            <span>{downloading ? 'Generating...' : 'Download'}</span>
                                        </button>
                                        <button
                                            onClick={handlePrintPayslip}
                                            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                                        >
                                            <span>🖨️</span>
                                            <span>Print</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* toggle */}
                    <div className="flex items-center justify-between pt-6 px-6">
                        <span className="text-sm text-gray-600">Show in PDF mode</span>
                        <div className="relative">
                            <input
                                type="checkbox"
                                id="pdf-mode-toggle"
                                className="sr-only"
                                checked={pdfMode}
                                onChange={handlePdfModeToggle}
                            />
                            <label 
                                htmlFor="pdf-mode-toggle"
                                className={`block w-12 h-6 rounded-full cursor-pointer transition-colors duration-200 ease-in-out ${
                                    pdfMode ? 'bg-blue-500' : 'bg-gray-300 hover:bg-gray-400'
                                }`}
                            >
                                <span 
                                    className={`block w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out ${
                                        pdfMode ? 'translate-x-6 translate-y-0.5' : 'translate-x-0.5 translate-y-0.5'
                                    }`}
                                />
                            </label>
                        </div>
                    </div>

                    {pdfMode ? (
                        <div className="p-6">
                            <div data-payslip-content>
                                <ElegantTemplate 
                                    isEmployeePortal={true} 
                                    data={{
                                        month: selectedMonth.month,
                                        netPay: currentData.takeHome,
                                        grossPay: totalEarnings,
                                        deductions: totalDeductions,
                                        earnings: earningsData,
                                        deductionsList: deductionsData,
                                        paidDays: 30,
                                        lopDays: 0
                                    }} 
                                    employee={mappedEmployee} 
                                />
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Rest of the component remains the same */}
                            <div className="p-6">
                                <div className="border rounded-lg overflow-hidden">
                                    <div className="bg-gray-50 p-4 border-b">
                                        <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                                            <div>
                                                <p className="font-medium">{selectedMonth.month}</p>
                                                <p>Paid Days: 30 • LOP Days: 0</p>
                                            </div>
                                            <div>
                                                <p className="font-medium">Bank Account No</p>
                                                <p>-</p>
                                            </div>
                                            <div>
                                                <p className="font-medium">UAN</p>
                                                <p>-</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2">
                                        {/* Earnings */}
                                        <div className="p-6 border-r">
                                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Earnings</h3>
                                            <div className="space-y-3">
                                                {earningsData.map((item, index) => (
                                                    <div key={index} className="flex justify-between">
                                                        <span className="text-gray-600">{item.label}</span>
                                                        <span className="font-medium">{formatCurrency(item.amount)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="border-t mt-4 pt-4">
                                                <div className="flex justify-between font-bold text-lg">
                                                    <span>Total Earnings</span>
                                                    <span>{formatCurrency(totalEarnings)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Deductions */}
                                        <div className="p-6">
                                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Deductions</h3>
                                            <div className="space-y-3">
                                                {deductionsData.map((item, index) => (
                                                    <div key={index} className="flex justify-between">
                                                        <span className="text-gray-600">{item.label}</span>
                                                        <span className="font-medium">{formatCurrency(item.amount)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="border-t mt-4 pt-4">
                                                <div className="flex justify-between font-bold text-lg">
                                                    <span>Total Deductions</span>
                                                    <span>{formatCurrency(totalDeductions)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Net Pay Summary */}
                                <div className="mt-6 bg-blue-50 p-6 rounded-lg border border-blue-200">
                                    <div className="text-center">
                                        <p className="text-sm text-blue-600 font-medium mb-2">
                                            Net Pay = Total Earnings - Total Deductions
                                        </p>
                                        <div className="text-3xl font-bold text-blue-800 mb-2">
                                            {formatCurrency(currentData.takeHome)}
                                        </div>
                                        <p className="text-sm text-gray-600">
                                            {convertToWords(currentData.takeHome)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PayslipEmployeePortalDetail;