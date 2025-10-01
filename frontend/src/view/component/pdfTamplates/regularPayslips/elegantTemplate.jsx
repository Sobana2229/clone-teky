import { useEffect, useRef, useState } from "react";
import { benefitsDataElegantTemplate, deductionsElegantTemplate, earningElegantTemplate } from "../../../../../data/dummy";

function ElegantTemplate({imgUrl="", availableDetailTamplate, logoScale, isEmployeePortal=false, data={}, employee={}}) {
    const contentRef = useRef(null);
    const [totalEarnings, setTotalEarnings] = useState(null);
    const [totalDeductions, setTotalDeductions] = useState(null);
    
    // Enhanced data mapper
    const mapEmployeePersonalDetail = (detail) => {
        const emp = detail.Employee || {};
        const org = detail.Organization || {};
        
        // Helper function to format address
        const formatAddress = (addressLine1, addressLine2, district, country, postcode) => {
            const parts = [addressLine1, addressLine2, district, country, postcode].filter(Boolean);
            return parts.length > 0 ? parts.join(", ") : "-";
        };
        
        // Helper function to format organization address
        const formatOrgAddress = (org) => {
            const parts = [
                org.addressLine1,
                org.addressLine2,
                org.addressLine3,
                org.City?.name,
                org.State?.name,
                org.Country?.name,
                org.postalCode
            ].filter(Boolean);
            return parts.length > 0 ? parts.join(", ") : "-";
        };
        
        return {
            // Basic Employee Info
            fullName: [emp.firstName, emp.middleName, emp.lastName].filter(Boolean).join(" ") || detail.nickname || "-",
            employeeId: emp.employeeId || detail.employeeUuid || "-",
            designation: emp.Designation?.name || detail.systemRole || "-",
            department: emp.Departement?.name || "-",
            joinDate: emp.joinDate || "",
            email: emp.email || detail.personalEmail || "-",
            phoneNumber: emp.phoneNumber || detail.personalMobile || "-",
            gender: emp.gender || "-",
            
            // Personal Details
            dateOfBirth: detail.dateOfBirth || "-",
            age: detail.age || "-",
            maritalStatus: detail.maritalStatus || "-",
            bloodGroup: detail.bloodGroup || "-",
            
            // Address Information
            presentAddress: formatAddress(
                detail.presentAddressLine1,
                detail.presentAddressLine2,
                detail.presentDistrict,
                detail.presentCountry,
                detail.presentPostcode
            ),
            permanentAddress: formatAddress(
                detail.permanentAddressLine1,
                detail.permanentAddressLine2,
                detail.permanentDistrict,
                detail.permanentCountry,
                detail.permanentPostcode
            ),
            workAddress: formatOrgAddress(org),
            
            // Banking Details
            bankName: detail.bankName || "-",
            bankBranch: detail.bankBranch || "-",
            accountNumber: detail.accountNumber || "-",
            bankAccountHolder: detail.bankAccountHolder || "-",
            
            // Statutory Details
            pfNumber: detail.tapNo || "-",
            uan: detail.scpNo || "-",
            pan: detail.idNumber || "-",
            esiNumber: detail.spkNo || "-",
            
            // Employment Details
            employmentType: detail.EmploymentType?.name || "-",
            employeeStatus: detail.employeeStatus || "-",
            citizenshipCategory: detail.citizenshipCategory || "-",
            
            // Emergency Contact
            emergencyContactName: detail.emergencyContactName || "-",
            emergencyContactMobile: detail.emergencyContactMobile || "-",
            
            // Work Location
            workLocation: org.addressLine1 || "-"
        };
    };
    
    // Dynamic data or fallback to dummy data
    const employeeData = employee && Object.keys(employee).length > 0 
        ? (employee.Employee ? mapEmployeePersonalDetail(employee) : employee)
        : {
            fullName: "Preet Setty",
            employeeId: "emp012",
            designation: "Software Engineer",
            department: "Product Development",
            joinDate: "21-09-2014"
        };

    const payrollData = data && Object.keys(data).length > 0 ? data : {
        month: "May 2025",
        netPay: 97870,
        grossPay: null,
        deductions: null,
        earnings: earningElegantTemplate,
        deductionsList: deductionsElegantTemplate,
        paidDays: 28,
        lopDays: 3
    };

    useEffect(() => {
        let formatTotalEarnings, formatTotalDeductions;
        
        if (payrollData.earnings && Array.isArray(payrollData.earnings)) {
            formatTotalEarnings = payrollData.earnings.reduce((sum, e) => sum + (e.amount || 0), 0);
        } else {
            formatTotalEarnings = earningElegantTemplate.reduce((sum, e) => sum + e.amount, 0);
        }

        if (payrollData.deductionsList && Array.isArray(payrollData.deductionsList)) {
            formatTotalDeductions = payrollData.deductionsList.reduce((sum, d) => sum + (d.amount || 0), 0);
        } else {
            formatTotalDeductions = deductionsElegantTemplate.reduce((sum, d) => sum + d.amount, 0);
        }

        setTotalEarnings(payrollData.grossPay || formatTotalEarnings);
        setTotalDeductions(payrollData.deductions || formatTotalDeductions);
    }, [data, payrollData]);

    const formatCurrency = (amount) => {
        return amount?.toLocaleString('en-IN', {minimumFractionDigits: 2}) || '0.00';
    };

    const convertToWords = (amount) => {
        const numberToWords = Math.floor(amount || 0).toLocaleString();
        return `Indian Rupee ${numberToWords} Only`;
    };

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        try {
            return new Date(dateString).toLocaleDateString('en-IN');
        } catch {
            return dateString;
        }
    };

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md">
            {/* Header */}
            <div className="flex justify-between items-center mb-8 border-b pb-3">
                <div className="flex items-center gap-4">
                    {!isEmployeePortal && imgUrl && (
                        <div className={`${logoScale?.size || 'w-16 h-16'} rounded-lg flex items-center justify-center overflow-hidden`}>
                            <img src={imgUrl} alt="logo_tamplates" className="w-full h-full object-cover" />
                        </div>
                    )}
                    <div className="w-[60%] flex flex-col space-y-2">
                        <h1 className="text-2xl font-bold text-gray-800">
                            {data.companyName || "emaar2"}
                        </h1>
                        {(availableDetailTamplate?.show_organisation_address || isEmployeePortal) && (
                            <p className="text-xs">
                                {employeeData.workAddress || "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make address 2 chennai Tamil Nadu 600008 India"}
                            </p>
                        )}
                    </div>
                </div>
                <div className="text-right w-[40%] h-full flex items-end justify-center flex-col">
                    <div className="text-gray-600 text-sm">Payslip For the Month</div>
                    <div className="text-xl font-bold">{payrollData.month}</div>
                </div>
            </div>

            {/* Employee Summary */}
            <div className="mb-4 flex items-center justify-between border-b pb-5">
                <div className="flex-row">
                    <h2 className="text-sm text-gray-700 mb-4 font-semibold">EMPLOYEE SUMMARY</h2>
                    <div className="flex rounded-md text-sm">
                        <table className="w-full text-sm table-fixed text-left">
                            <tbody>
                                <tr>
                                    <td className="text-gray-500 w-40">Employee Name</td>
                                    <td className="text-gray-500 w-4 text-center py-2">:</td>
                                    <td className="font-medium whitespace-nowrap">
                                        {employeeData.fullName}
                                    </td>
                                </tr>
                                {(availableDetailTamplate?.show_designation || isEmployeePortal) && (
                                    <tr>
                                        <td className="text-gray-500">Designation</td>
                                        <td className="text-gray-500 text-center py-2">:</td>
                                        <td className="font-medium whitespace-nowrap">
                                            {employeeData.designation}
                                        </td>
                                    </tr>
                                )}
                                <tr>
                                    <td className="text-gray-500">Employee ID</td>
                                    <td className="text-gray-500 text-center py-2">:</td>
                                    <td className="font-medium whitespace-nowrap">
                                        {employeeData.employeeId}
                                    </td>
                                </tr>
                                {(availableDetailTamplate?.show_department || isEmployeePortal) && (
                                    <tr>
                                        <td className="text-gray-500">Department</td>
                                        <td className="text-gray-500 text-center py-2">:</td>
                                        <td className="font-medium whitespace-nowrap">
                                            {employeeData.department}
                                        </td>
                                    </tr>
                                )}
                                <tr>
                                    <td className="text-gray-500">Date of Joining</td>
                                    <td className="text-gray-500 text-center py-2">:</td>
                                    <td className="font-medium whitespace-nowrap">
                                        {formatDate(employeeData.joinDate)}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="text-gray-500">Pay Period</td>
                                    <td className="text-gray-500 text-center py-2">:</td>
                                    <td className="font-medium whitespace-nowrap">
                                        {payrollData.month}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="text-gray-500">Pay Date</td>
                                    <td className="text-gray-500 text-center py-2">:</td>
                                    <td className="font-medium whitespace-nowrap">
                                        {payrollData.payDate || formatDate(new Date())}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                        <div className="w-[60%] h-1/2 rounded-lg border-2 overflow-hidden">
                            <div className="w-full">
                                <div className="w-full p-6 bg-green-50">
                                    <div className="flex flex-col space-y-1 items-start justify-start rounded-s px-4 border-s-2 border-green-400">
                                        <div className="text-xl font-bold text-gray-800">
                                            ${formatCurrency(payrollData.netPay)}
                                        </div>
                                        <div className="text-sm font-normal text-gray-400">Total Net Pay</div>
                                    </div>
                                </div>
                                <div className="space-y-2 px-6 py-4 text-sm">
                                    <div className="flex space-x-10">
                                        <span className="text-gray-500">Paid Days</span>
                                        <span className="font-medium">: {payrollData.paidDays}</span>
                                    </div>
                                    <div className="flex space-x-10">
                                        <span className="text-gray-500">LOP Days</span>
                                        <span className="font-medium">: {payrollData.lopDays}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PF and UAN */}
            {!isEmployeePortal && (
                <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
                    <div className="space-y-3">
                        <div className="flex">
                            <span className="w-32 text-gray-500">PF A/C Number</span>
                            <span className="text-gray-500 mr-2">:</span>
                            <span className="font-medium">{employeeData.pfNumber}</span>
                        </div>
                        {availableDetailTamplate?.show_bank_account_number && (
                            <div className="flex">
                                <span className="w-32 text-gray-500">Bank Account No</span>
                                <span className="text-gray-500 mr-2">:</span>
                                <span className="font-medium">{employeeData.accountNumber}</span>
                            </div>
                        )}
                        {availableDetailTamplate?.show_work_location && (
                            <div className="flex">
                                <span className="w-32 text-gray-500">Work Location</span>
                                <span className="text-gray-500 mr-2">:</span>
                                <span className="font-medium">{employeeData.workLocation}</span>
                            </div>
                        )}
                    </div>
                    <div className="space-y-3">
                        <div className="flex">
                            <span className="w-32 text-gray-500">UAN</span>
                            <span className="text-gray-500 mr-2">:</span>
                            <span className="font-medium">{employeeData.uan}</span>
                        </div>
                        {availableDetailTamplate?.show_pan && (
                            <div className="flex">
                                <span className="w-32 text-gray-500">PAN</span>
                                <span className="text-gray-500 mr-2">:</span>
                                <span className="font-medium">{employeeData.pan}</span>
                            </div>
                        )}
                        <div className="flex">
                            <span className="w-32 text-gray-500">ESI Number</span>
                            <span className="text-gray-500 mr-2">:</span>
                            <span className="font-medium">{employeeData.esiNumber}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Earnings and Deductions Table */}
            <div className="grid grid-cols-2 gap-8 mb-8 rounded-lg border-2 text-xs">
                {/* Earnings */}
                <div className="p-3">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b-2 border-gray-300">
                                <th className="text-left py-3 font-semibold text-gray-700">EARNINGS</th>
                                <th className="text-right py-3 font-semibold text-gray-700">AMOUNT</th>
                                {(availableDetailTamplate?.show_ytd_values && !isEmployeePortal) && (
                                    <th className="text-right py-3 font-semibold text-gray-700">YTD</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {(payrollData.earnings || earningElegantTemplate).map((e, index) => (
                                <tr key={e?.label || index}>
                                    <td className="py-2 text-gray-600">{e?.label}</td>
                                    <td className="py-2 text-right font-medium">
                                        ${formatCurrency(e?.amount)}
                                    </td>
                                    {(availableDetailTamplate?.show_ytd_values && !isEmployeePortal) && (
                                        <td className="py-2 text-right font-medium">
                                            ${formatCurrency(e?.ytd)}
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Deductions */}
                <div className="p-3">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b-2 border-gray-300">
                                <th className="text-left py-3 font-semibold text-gray-700">DEDUCTIONS</th>
                                <th className="text-right py-3 font-semibold text-gray-700">AMOUNT</th>
                                {(availableDetailTamplate?.show_ytd_values && !isEmployeePortal) && (
                                    <th className="text-right py-3 font-semibold text-gray-700">YTD</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {(payrollData.deductionsList || deductionsElegantTemplate).map((d, index) => (
                                <tr key={d?.label || index}>
                                    <td className="py-2 text-gray-600">{d?.label}</td>
                                    <td className="py-2 text-right font-medium">
                                        ${formatCurrency(d?.amount)}
                                    </td>
                                    {(availableDetailTamplate?.show_ytd_values && !isEmployeePortal) && (
                                        <td className="py-2 text-right font-medium">
                                            ${formatCurrency(d?.ytd)}
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="col-span-2 p-3 pt-3 flex justify-between font-semibold text-gray-800 bg-gray-100">
                    <div className="flex items-center space-x-2">
                        <span>Gross Earnings</span>
                        <span>${formatCurrency(totalEarnings)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span>Total Deductions</span>
                        <span>${formatCurrency(totalDeductions)}</span>
                    </div>
                </div>
            </div>

            {/* Total Net Payable */}
            <div className="bg-white border-2 rounded-lg mb-6 text-sm overflow-hidden">
                <div className="flex">
                    <div className="space-y-1 w-[85%] p-3">
                        <h3 className="font-semibold text-gray-800">TOTAL NET PAYABLE</h3>
                        <p className="text-gray-500 text-xs">Gross Earnings - Total Deductions</p>
                    </div>
                    <div className="text-sm flex-1 font-bold text-gray-800 bg-green-50 flex items-center justify-center p-3">
                        ${formatCurrency(payrollData.netPay)}
                    </div>
                </div>
            </div>

            {/* Amount in Words */}
            <div className="text-right text-black text-xs border-b-2 pb-5 pt-3">
                <span className="font-normal text-gray-500">Amount In Words :</span> {convertToWords(payrollData.netPay)}
            </div>
            <div className="w-full flex items-center justify-center text-gray-500 text-xs py-10">
                -- This is a system-generated document. --
            </div>

            {/* Benefits Summary */}
            {!isEmployeePortal && availableDetailTamplate?.show_benefits_summary && (
                <div className="w-full h-fit">
                    <div className="bg-white flex flex-col space-y-3">
                        <div className="flex space-y-1 flex-col">
                            <h2 className="text-normal text-sm font-semibold text-gray-900">Benefits Summary</h2>
                            <p className="text-gray-600 text-xs">
                                This section provides a detailed breakdown of benefit contributions made by both you and your employer.
                            </p>
                        </div>
                        <div className="overflow-x-auto rounded-lg shadow-lg border border-gray-200">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr className="text-xs">
                                        <th className="text-left py-3 px-6 font-semibold text-gray-700 uppercase tracking-wider">BENEFITS</th>
                                        <th className="text-right py-3 px-6 font-semibold text-gray-700 uppercase tracking-wider">EMPLOYEE<br />CONTRIBUTION</th>
                                        {availableDetailTamplate?.show_ytd_values && (
                                            <th className="text-right py-3 px-6 font-semibold text-gray-700 uppercase tracking-wider">EMPLOYEE YTD</th>
                                        )}
                                        <th className="text-right py-3 px-6 font-semibold text-gray-700 uppercase tracking-wider">EMPLOYER<br />CONTRIBUTION</th>
                                        {availableDetailTamplate?.show_ytd_values && (
                                            <th className="text-right py-3 px-6 font-semibold text-gray-700 uppercase tracking-wider">EMPLOYER YTD</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {(payrollData.benefits || benefitsDataElegantTemplate).map((item, index) => (
                                        <tr key={index} className="text-xs">
                                            <td className="py-4 px-6 font-light text-gray-900">{item.benefit}</td>
                                            <td className="py-4 text-right px-6 text-gray-700">{item.employeeContribution}</td>
                                            {availableDetailTamplate?.show_ytd_values && (
                                                <td className="py-4 text-right px-6 text-gray-700">{item.employeeYTD}</td>
                                            )}
                                            <td className="py-4 text-right px-6 text-gray-700">{item.employerContribution}</td>
                                            {availableDetailTamplate?.show_ytd_values && (
                                                <td className="py-4 text-right px-6 text-gray-700">{item.employerYTD}</td>
                                            )}
                                        </tr>
                                    ))}
                                    <tr className="bg-gray-50 font-normal text-gray-900 border-t-2 border-gray-300 text-xs">
                                        <td className="py-3 px-6 font-semibold">Total Benefits</td>
                                        <td className="py-3 text-right px-6">
                                            ${payrollData.totalEmployeeBenefits || "50"}
                                        </td>
                                        <td className="py-3 text-right px-6"></td>
                                        <td className="py-3 text-right px-6">
                                            ${payrollData.totalEmployerBenefits || "175"}
                                        </td>
                                        <td className="py-3 text-right px-6"></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ElegantTemplate;
