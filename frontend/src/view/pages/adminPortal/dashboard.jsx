import { ArrowRightIcon, ArrowSquareOut, Calendar, CaretDownIcon, CaretLeft, CaretRight, ChartBar, CurrencyDollarIcon, FileText, Funnel, PersonArmsSpread, SuitcaseIcon, User, Wallet } from "@phosphor-icons/react";
import HeaderReusable from "../../component/setting/headerReusable";
import dayjs from "dayjs";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import DashboardAreaChart from "../../component/adminPortal/dashboardAreaChart";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import reportStoreManagements from "../../../store/tdPayroll/report";
import authStoreManagements from "../../../store/tdPayroll/auth";
import { Plant } from "@phosphor-icons/react/dist/ssr";

function Dashboard() {
  const { fetchDataReport, dataDashboard, loading } = reportStoreManagements();
  const { user } = authStoreManagements();
  const [isDropdownPeriodOpen, setIsDropdownPeriodOpen] = useState(false);
  const [isDropdownFilterOpen, setIsDropdownFilterOpen] = useState(false);
  const [pieChartToggle, setPieChartToggle] = useState('loan'); // 'loan' or 'advanceSalary'
  const [selectedPieSlice, setSelectedPieSlice] = useState(null); // { name, value, index }
  const [filter, setFilter] = useState({
    selectedPeriod: dayjs().format("YYYY-MM"),
    component: "All Components + Taxes",
  })
  const [periodType, setPeriodType] = useState('1Y'); // '3M', '6M', '1Y', 'CF'
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('All Notification');
  
  // Period Picker
  const [currentView, setCurrentView] = useState("month"); // "month" or "year"
  const [viewYear, setViewYear] = useState(dayjs().year());
  
  // CF Date Range Picker States
  const [cfStartDate, setCfStartDate] = useState(null); // format: 'YYYY-MM'
  const [cfEndDate, setCfEndDate] = useState(null); // format: 'YYYY-MM'
  const [startViewYear, setStartViewYear] = useState(dayjs().year());
  const [endViewYear, setEndViewYear] = useState(dayjs().year());
  const [startCurrentView, setStartCurrentView] = useState("month"); // "month" or "year"
  const [endCurrentView, setEndCurrentView] = useState("month"); // "month" or "year"
  const [activePicker, setActivePicker] = useState('start'); // 'start' or 'end'
  
  const [months] = useState([
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
  ]);
  const yearsPeriodPicker = Array.from({ length: 11 }, (_, i) => viewYear - 5 + i);
  const startYearsPeriodPicker = Array.from({ length: 11 }, (_, i) => startViewYear - 5 + i);
  const endYearsPeriodPicker = Array.from({ length: 11 }, (_, i) => endViewYear - 5 + i);

  // CF Date Range handlers
  const handleCfStartSelect = (year, monthIndex) => {
    const newStartDate = `${year}-${monthIndex.toString().padStart(2, '0')}`;
    setCfStartDate(newStartDate);
    // If end date is before start date, reset end date
    if (cfEndDate && dayjs(newStartDate).isAfter(dayjs(cfEndDate))) {
      setCfEndDate(null);
    }
  };

  const handleCfEndSelect = (year, monthIndex) => {
    const newEndDate = `${year}-${monthIndex.toString().padStart(2, '0')}`;
    // Only allow end date >= start date and within 12-month window
    if (cfStartDate) {
      const startDate = dayjs(cfStartDate);
      const endDate = dayjs(newEndDate);
      if (endDate.isBefore(startDate)) {
        return;
      }
      // Check if within 12-month window
      const maxEndDate = startDate.add(11, 'month');
      if (endDate.isAfter(maxEndDate)) {
        return;
      }
    }
    setCfEndDate(newEndDate);
  };

  const handleCfDone = () => {
    if (cfStartDate && cfEndDate) {
      setFilter((prev) => ({
        ...prev,
        selectedPeriod: cfStartDate,
        cfStartDate: cfStartDate,
        cfEndDate: cfEndDate,
      }));
      setIsDropdownPeriodOpen(false);
    }
  };

  const handleCfCancel = () => {
    setIsDropdownPeriodOpen(false);
    // Reset to previous values if needed
    if (filter.cfStartDate && filter.cfEndDate) {
      setCfStartDate(filter.cfStartDate);
      setCfEndDate(filter.cfEndDate);
    }
  };

  const handlePeriodSelect = (viewYear, monthIndex) => {
    setFilter((prev) => ({
      ...prev,
      selectedPeriod: `${viewYear}-${monthIndex.toString().padStart(2, '0')}`,
    }));
    setIsDropdownPeriodOpen(false);
  };

  const handlePeriodTypeSelect = (type) => {
    setPeriodType(type);
    if (type === 'CF') {
      setIsDropdownPeriodOpen(true);
    } else {
      setIsDropdownPeriodOpen(false);
      // Clear CF dates when switching to preset periods
      setFilter((prev) => ({
        ...prev,
        cfStartDate: null,
        cfEndDate: null,
      }));
      setCfStartDate(null);
      setCfEndDate(null);
    }
  };

  // Calculate date range based on periodType
  const getDateRangeForPeriod = () => {
    const now = dayjs();
    switch (periodType) {
      case '3M':
        // Last 3 months from current month
        return {
          startDate: now.subtract(2, 'month').startOf('month').format('YYYY-MM-DD'),
          endDate: now.endOf('month').format('YYYY-MM-DD')
        };
      case '6M':
        // Last 6 months from current month
        return {
          startDate: now.subtract(5, 'month').startOf('month').format('YYYY-MM-DD'),
          endDate: now.endOf('month').format('YYYY-MM-DD')
        };
      case '1Y':
        // Current year Jan-Dec
        return {
          startDate: now.startOf('year').format('YYYY-MM-DD'),
          endDate: now.endOf('year').format('YYYY-MM-DD')
        };
      case 'CF':
        // Custom filter - use cfStartDate and cfEndDate
        if (filter.cfStartDate && filter.cfEndDate) {
          return {
            startDate: dayjs(filter.cfStartDate).startOf('month').format('YYYY-MM-DD'),
            endDate: dayjs(filter.cfEndDate).endOf('month').format('YYYY-MM-DD')
          };
        }
        // Fallback to current year if CF dates not set
        return {
          startDate: now.startOf('year').format('YYYY-MM-DD'),
          endDate: now.endOf('year').format('YYYY-MM-DD')
        };
      default:
        return {
          startDate: now.startOf('year').format('YYYY-MM-DD'),
          endDate: now.endOf('year').format('YYYY-MM-DD')
        };
    }
  };

  const handleFilterChange = (filterOption) => {
    setFilter((prev) => ({
      ...prev,
      component: filterOption,
    }));
    setIsDropdownFilterOpen(false);
  }

  // handleClickOutside for both dropdowns
  const periodPickerRef = useRef(null);
  const filterPickerRef = useRef(null);
  const notifPickerRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownPeriodOpen && periodPickerRef.current && !periodPickerRef.current.contains(event.target)) {
        setIsDropdownPeriodOpen(false);
      }
      if (isDropdownFilterOpen && filterPickerRef.current && !filterPickerRef.current.contains(event.target)) {
        setIsDropdownFilterOpen(false);
      }
      if (notifDropdownOpen && notifPickerRef.current && !notifPickerRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownPeriodOpen, isDropdownFilterOpen, notifDropdownOpen]);

  // Fetch dashboard data on mount and when period changes
  useEffect(() => {
    const fetchDashboardData = async () => {
      const access_token = localStorage.getItem("accessToken");
      if (!access_token) return;
      
      // Skip fetch if CF mode but dates not set yet
      if (periodType === 'CF' && (!filter.cfStartDate || !filter.cfEndDate)) {
        return;
      }
      
      const dateRange = getDateRangeForPeriod();
      await fetchDataReport(access_token, dateRange, "dashboard");
    };
    
    fetchDashboardData();
  }, [filter.cfStartDate, filter.cfEndDate, periodType]);

  // Get data from API or use defaults
  const employeeData = dataDashboard?.employees || { total: 0, citizen: 0, permanent: 0, foreign: 0, active: 0, inactive: 0, spkEnabled: 0, spkDisabled: 0 };
  const advanceData = dataDashboard?.advance || { salary: 0, spk: 0 };
  const deductionData = dataDashboard?.deduction || { loan: 0, advanceSalary: 0 };
  const pieChartData = dataDashboard?.loanPieData?.length > 0 
    ? dataDashboard.loanPieData 
    : [{ name: 'No Data', value: 1, color: '#e5e7eb' }];
  const pieChartDataAdvanceSalary = dataDashboard?.advanceSalaryPieData?.length > 0 
    ? dataDashboard.advanceSalaryPieData 
    : [{ name: 'No Data', value: 1, color: '#e5e7eb' }];

  const total = dataDashboard?.totalLoan || 0;
  const totalAdvanceSalary = dataDashboard?.totalAdvanceSalary || 0;

  // Reset selected pie slice when toggle changes
  useEffect(() => {
    setSelectedPieSlice(null);
  }, [pieChartToggle]);

  // Compute center label and value based on selection
  const defaultPieCenterLabel = pieChartToggle === 'loan' ? 'All Loans' : 'All Advance Salary';
  const defaultPieCenterValue = pieChartToggle === 'loan' ? total : totalAdvanceSalary;
  const pieCenterLabel = selectedPieSlice?.name || defaultPieCenterLabel;
  const pieCenterValue = selectedPieSlice?.value ?? defaultPieCenterValue;

  // Compute paid and pending based on selection
  const currentPieData = pieChartToggle === 'loan' ? pieChartData : pieChartDataAdvanceSalary;
  const totalPaid = selectedPieSlice?.paid ?? currentPieData.reduce((sum, item) => sum + (parseFloat(item.paid) || 0), 0);
  const totalPending = selectedPieSlice?.pending ?? currentPieData.reduce((sum, item) => sum + (parseFloat(item.pending) || 0), 0);

  // Calculate percentages for employee bar
  const useNormalizedEmployeeBar = true;
  const employeeBarTotal = (employeeData.citizen || 0) + (employeeData.permanent || 0) + (employeeData.foreign || 0);
  const employeePercentageTotal = employeeBarTotal > 0 ? employeeBarTotal : employeeData.total;
  const citizenPercentage = employeePercentageTotal > 0 ? (employeeData.citizen / employeePercentageTotal) * 100 : 0;
  const permanentPercentage = employeePercentageTotal > 0 ? (employeeData.permanent / employeePercentageTotal) * 100 : 0;
  const foreignPercentage = employeePercentageTotal > 0 ? (employeeData.foreign / employeePercentageTotal) * 100 : 0;
  let citizenBarPercentage = citizenPercentage;
  let permanentBarPercentage = permanentPercentage;
  let foreignBarPercentage = foreignPercentage;
  if (employeePercentageTotal > 0) {
    const remainder = 100 - (citizenBarPercentage + permanentBarPercentage + foreignBarPercentage);
    if (Math.abs(remainder) > 0.0001) {
      if ((employeeData.foreign || 0) > 0) {
        foreignBarPercentage = Math.max(0, foreignBarPercentage + remainder);
      } else if ((employeeData.permanent || 0) > 0) {
        permanentBarPercentage = Math.max(0, permanentBarPercentage + remainder);
      } else {
        citizenBarPercentage = Math.max(0, citizenBarPercentage + remainder);
      }
    }
  }

  // Get notification data from API
  const dataNotif = dataDashboard?.dataNotif || { reimbursements: [], leave: [], regulation: [] };

  const claims = [
    { id: 1, type: 'Reimbursements', label: 'Reimbursements claim(s) pending approval.', initials: dataNotif.reimbursements || [] },
    { id: 2, type: 'Leave', label: 'Leave claim(s) pending approval.', initials: dataNotif.leave || [] },
    { id: 3, type: 'Attendance', label: 'Attendance claim(s) pending approval.', initials: dataNotif.regulation || [] },
  ];

  // Random background colors for avatars
  const avatarColors = [
    'bg-red-200', 'bg-blue-200', 'bg-green-200', 'bg-yellow-200', 
    'bg-purple-200', 'bg-pink-200', 'bg-indigo-200', 'bg-teal-200',
    'bg-orange-200', 'bg-cyan-200'
  ];

  const getRandomColor = (index) => {
    return avatarColors[index % avatarColors.length];
  };

  const formatCurrency = (amount) => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleClaimClick = (claim) => {
    if (onClaimClick) {
      onClaimClick(claim);
    }
  };

  // Generate 12-month window from start date
  const getEndMonthOptions = () => {
    if (!cfStartDate) return [];
    const startDate = dayjs(cfStartDate);
    const options = [];
    for (let i = 0; i < 12; i++) {
      const monthDate = startDate.add(i, 'month');
      options.push({
        year: monthDate.year(),
        month: monthDate.month(), // 0-11
        monthIndex: monthDate.month() + 1, // 1-12
        label: months[monthDate.month()]
      });
    }
    return options;
  };

  return (
    <div
      className="
          w-full h-full 
          flex flex-col items-start justify-start
          bg-white
        "
    >
      {/* Sub Header */}
      <div
        className="
            w-full
            flex flex-row flex-shrink-0
            pt-16
          "
      >
        <HeaderReusable
          title={"Dashboard"}
          isAddData={false}
          isOption={false}
          isShowX={true}
          handleX={null}
        />
      </div>

      {/* Main Container - gray border w/ padding */}
      <div
        className="
          flex flex-col
          items-start justify-start
          w-full h-full
          p-6
          overflow-auto
          "
      >
        {/* Sub Container - white bg rounded */}
        <div
          className="
            flex flex-row flex-grow items-start justify-start
            w-full
          "        
        >
          {/* Left Section - Main Area */}
          <div
            className="
              flex flex-col
              w-full h-full
              p-6 px-10
              bg-white
              rounded-tl-lg rounded-bl-lg
            "
          >
            {/* Welcome Section */}
            <div
              className="
              w-full h-fit
              rounded-lg
              px-8 py-1
              bg-gradient-to-r from-orange-300 via-orange-400 to-pink-400
              shadow-lg
              flex items-center justify-between
            "
            >
              <div className="flex items-center gap-6">
                <div
                  className="
                  px-5
                  flex items-center justify-center
                "
                >
                  <span className="text-orange-600 text-[70px] font-bold">{user?.name?.charAt(0)?.toUpperCase() || 'M'}</span>
                </div>

                {/* Pipe Dashed Separator */}
                <div
                  className="
                  h-[90px] mx-2
                  border-l 
                  border-dashed 
                  border-gray-500
                "
                ></div>

                <div>
                  <p className="text-sm text-gray-500 mb-1">Have a productive day!</p>
                  <h1 className="text-3xl font-semibold text-gray-900">
                    Welcome back, {user?.name || 'User'}
                  </h1>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-sm text-gray-700">{dayjs().format('DD MMMM YYYY')}</p>
                <h2 className="text-4xl font-bold text-gray-900">Today</h2>
              </div>
            </div>

            {/* Total Employees Section */}
            <div
              className="w-full flex items-center justify-between space-x-6 my-6"
            >
              {/* First Part */}
              <div
                className="
                flex flex-col items-start justify-start
                w-full h-fit
                gap-4
              "
              >
                {/* Progress Section */}
                <div
                  className="
                  flex flex-col items-start justify-start
                  w-full h-[250px]
                  border border-gray-200
                  rounded-lg 
                  px-6 py-4
                "
                >
                  {/* Total Employees */}
                  <h2 className="text-lg font-normal text-gray-700 mb-10">Employees</h2>

                  <div className="text-5xl font-normal text-gray-800 mb-4">
                    {employeeData.total}
                  </div>

                  {/* Progress Bar */}
                  {useNormalizedEmployeeBar ? (
                    <div className="w-full h-2 rounded-full mb-4 flex overflow-visible">
                      <div
                        className="h-full bg-[#FFD41F] relative group cursor-pointer rounded-l-full"
                        style={{ width: `${citizenBarPercentage}%` }}
                      >
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
                          <div className="bg-black text-white p-2 rounded-md flex items-center justify-center gap-2 min-w-[100px]">
                            <div className="flex items-center gap-2">
                              <PersonArmsSpread size={18} weight="fill" className="text-[#FFD41F]" />
                              <span className="text-base font-normal">Citizen</span>
                            </div>
                            <span className="text-base font-semibold">{employeeData.citizen}</span>
                          </div>
                          <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-t-[7px] border-l-transparent border-r-transparent border-t-black mx-auto"></div>
                        </div>
                      </div>

                      <div
                        className="h-full bg-[#884DFF] relative group cursor-pointer"
                        style={{ width: `${permanentBarPercentage}%` }}
                      >
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
                          <div className="bg-black text-white p-2 rounded-md flex items-center justify-center gap-2 min-w-[100px]">
                            <div className="flex items-center gap-2">
                              <PersonArmsSpread size={18} weight="fill" className="text-[#884DFF]" />
                              <span className="text-base font-normal">Permanent</span>
                            </div>
                            <span className="text-base font-semibold">{employeeData.permanent}</span>
                          </div>
                          <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-t-[7px] border-l-transparent border-r-transparent border-t-black mx-auto"></div>
                        </div>
                      </div>

                      <div
                        className="h-full bg-[#00E096] relative group cursor-pointer rounded-r-full"
                        style={{ width: `${foreignBarPercentage}%` }}
                      >
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
                          <div className="bg-black text-white p-2 rounded-md flex items-center justify-center gap-2 min-w-[100px]">
                            <div className="flex items-center gap-2">
                              <PersonArmsSpread size={18} weight="fill" className="text-[#00E096]" />
                              <span className="text-base font-normal">Foreigner</span>
                            </div>
                            <span className="text-base font-semibold">{employeeData.foreign}</span>
                          </div>
                          <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-t-[7px] border-l-transparent border-r-transparent border-t-black mx-auto"></div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="w-full h-2 rounded-full mb-4 flex overflow-hidden"
                    >
                      <div
                        className="h-full bg-[#FFD41F] relative"
                        style={{ width: `${citizenPercentage}%` }}
                      >
                      </div>
                      <div
                        className="h-full bg-[#884DFF]"
                        style={{ width: `${permanentPercentage}%` }}
                      ></div>
                      <div
                        className="h-full bg-[#00E096] rounded-r-full"
                        style={{ width: `${foreignPercentage}%` }}
                      ></div>
                    </div>
                  )}
                  {/* Legend */}
                  <div
                    className="
                    min-w-full
                    flex items-center justify-end gap-8 text-sm text-gray-600
                  "
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#FFD41F]"></div>
                      <span>{Math.round(citizenPercentage)}% Citizen</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#884DFF]"></div>
                      <span>{Math.round(permanentPercentage)}% Permanent</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#00E096]"></div>
                      <span>{Math.round(foreignPercentage)}% Foreigner</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col w-[60%] h-full space-y-4">
                <div className="w-full h-full border border-gray-200 rounded-lg p-4 space-y-2">
                  {/* Employees Status */}
                  <h2 className="text-lg font-normal text-gray-700">Employees Status</h2>
                  <div className="w-full flex items-center justify-between space-x-5">
                    <div className="w-full rounded-lg bg-green-100 py-2 px-4 text-lg flex items-center justify-between font-medium">
                      {employeeData.active} <span className="text-sm font-normal text-green-600">Active</span>
                    </div>
                    <div className="w-full rounded-lg bg-red-100 py-2 px-4 text-lg flex items-center justify-between font-medium">
                      {employeeData.inactive} <span className="text-sm font-normal text-red-600">Inactive</span>
                    </div>
                  </div>
                </div>
                <div className="w-full h-full border border-gray-200 rounded-lg p-4 space-y-2">
                  {/* SPK Status */}
                  <h2 className="text-lg font-normal text-gray-700 mb-2">SPK Status</h2>
                  <div className="w-full flex items-center justify-between space-x-5">
                    <div className="w-full rounded-lg bg-green-100 py-2 px-4 text-lg flex items-center justify-between font-medium">
                      {employeeData.spkEnabled} <span className="text-sm font-normal text-green-600">Enabled</span>
                    </div>
                    <div className="w-full rounded-lg bg-red-100 py-2 px-4 text-lg flex items-center justify-between font-medium">
                      {employeeData.spkDisabled} <span className="text-sm font-normal text-red-600">Disabled</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full flex items-center justify-between space-x-6">
              <div
                className="
                flex items-start justify-start
                w-full h-fit
                border border-gray-200
                rounded-lg 
                px-6 py-4
              "
              >
                <div className="w-full h-[100px] flex flex-col items-center gap-4 justify-center relative">
                  <h2 className="w-full text-lg text-left font-normal text-gray-600 mb-1">Upcoming Payment</h2>
                  <div className="w-full flex items-center justify-">
                    <div>
                      <p className="text-3xl font-semibold text-gray-800">
                        {dayjs(filter.selectedPeriod).add(1, 'month').startOf('month').add(3, 'day').format('MMM DD')}<span className="text-gray-400 font-normal text-2xl">{dayjs(filter.selectedPeriod).add(1, 'month').startOf('month').add(3, 'day').format(',YYYY')}</span>
                      </p>
                    </div>
                  </div>
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center absolute top-1/2 right-0  -translate-y-1/2">
                    <Calendar className="text-5xl" weight="regular" />
                  </div>
                </div>
              </div>
              <div
                className="
                flex items-start justify-start
                w-full h-fit
                border border-gray-200
                rounded-lg 
                px-6 py-4
              "
              >
                <div className="w-full h-[100px] flex flex-col items-center gap-4 justify-center relative">
                  <h2 className="w-full text-lg text-left font-normal text-gray-600 mb-1">Total Outstanding</h2>
                  <div className="w-full flex items-center justify-">
                    <div>
                      <p className="text-3xl font-semibold text-gray-800">
                        {formatCurrency(deductionData.loan + deductionData.advanceSalary)}
                      </p>
                    </div>
                  </div>
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center absolute top-1/2 right-0  -translate-y-1/2">
                    <ChartBar className="text-5xl" weight="regular" />
                  </div>
                </div>
              </div>
            </div>

            {/* Header Filterbar Section */}
            <div
              className="
              gap-6 mt-6
            "
            >
              <div
                className="flex flex-row items-center justify-between gap-4 relative"
              >
                <h1
                  className="flex-1 text-xl font-semibold text-gray-900"
                >
                  For the financial year: {(() => {
                    const dateRange = getDateRangeForPeriod();
                    if (periodType === '1Y') {
                      return dayjs(dateRange.startDate).format('YYYY');
                    } else if (periodType === 'CF' && filter.cfStartDate && filter.cfEndDate) {
                      return `${dayjs(filter.cfStartDate).format('MMM YYYY')} - ${dayjs(filter.cfEndDate).format('MMM YYYY')}`;
                    } else {
                      return `${dayjs(dateRange.startDate).format('MMM YYYY')} - ${dayjs(dateRange.endDate).format('MMM YYYY')}`;
                    }
                  })()}
                </h1>
                {/* Filter Dropdown */}
                <button
                  onClick={() => setIsDropdownFilterOpen(!isDropdownFilterOpen)}
                  className="flex items-center flex-shrink-0 px-2 gap-2 rounded-lg border border-gray-300"
                >
                  <div className={`w-2 h-2 ${
                      filter.component === "All Components" ? "bg-gray-500" :
                      filter.component === "Salary" ? "bg-[#14C9A3]" :
                      filter.component === "Loan And Advance Salary" ? "bg-[#1F87FF]" :
                        "bg-[#FF8800]"
                    } rounded-full`}></div>

                  <span className="text-sm text-gray-600 whitespace-nowrap">
                    {filter.component}
                  </span>

                  <div className="relative">
                    <div
                      className="flex items-center space-x-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      <CaretDownIcon
                        size={16}
                        className={`transition-transform duration-200 ${isDropdownFilterOpen ? 'rotate-180' : ''
                          }`}
                      />
                    </div>

                    {isDropdownFilterOpen && (
                      <div
                        ref={filterPickerRef}
                        className="absolute top-full -right-2 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50"
                      >
                        <button
                          onClick={() => {
                            handleFilterChange("All Components");
                          }}
                          className={`
                            w-full px-4 py-3 flex items-center gap-3 hover:bg-blue-50 
                            ${filter.component === "All Components" ? "border-l-4 border-blue-600" : "border-l-4 border-transparent"}
                          `}
                        >
                          <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                          <span className="text-sm font-medium text-gray-900">All Components</span>
                        </button>

                        <button
                          onClick={() => {
                            handleFilterChange("Salary");
                          }}
                          className={`
                            w-full px-4 py-3 flex items-center gap-3 hover:bg-blue-50 
                            ${filter.component === "Salary" ? "border-l-4 border-blue-600" : "border-l-4 border-transparent"}
                          `}
                        >
                          <div className="w-2 h-2 bg-[#14C9A3] rounded-full"></div>
                          <span className="text-sm font-medium text-gray-900">Salary</span>
                        </button>

                        <button
                          onClick={() => {
                            handleFilterChange("Loan And Advance Salary");
                          }}
                          className={`
                            w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50
                            ${filter.component === "Loan And Advance Salary" ? "border-l-4 border-blue-600" : "border-l-4 border-transparent"}
                          `}
                        >
                          <div className="w-2 h-2 bg-[#1F87FF] rounded-full"></div>
                          <span className="text-sm text-gray-700">Loan And Advance Salary</span>
                        </button>

                        <button
                          onClick={() => {
                            handleFilterChange("SPK");
                          }}
                          className={`
                            w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50
                            ${filter.component === "SPK" ? "border-l-4 border-blue-600" : "border-l-4 border-transparent"}
                          `}
                        >
                          <div className="w-2 h-2 bg-[#FF8800] rounded-full"></div>
                          <span className="text-sm text-gray-700">SPK</span>
                        </button>
                      </div>
                    )}
                  </div>
                </button>

                {/* Period Filter Buttons */}
                <div className="flex items-center overflow-hidden relative">
                  {['3M', '6M', '1Y', 'CF'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handlePeriodTypeSelect(type)}
                      className={`px-3 py-1 text-sm font-medium transition-colors ${
                        periodType === type
                          ? 'bg-gray-100 text-gray-900'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {/* CF Date Range Picker Dropdown */}
                {isDropdownPeriodOpen && periodType === 'CF' && (
                  <div
                    className="absolute top-full right-0 mt-1 bg-white border border-[#E5E7EB] rounded-lg shadow-lg z-20"
                    ref={periodPickerRef}
                  >
                    <div className="flex">
                      {/* Start Date Picker */}
                      <div className="border-r border-[#E5E7EB]">
                        {/* Start Header */}
                        <div className="flex items-center justify-between p-3 border-b border-[#E5E7EB]">
                          {startCurrentView === "month" ? (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStartViewYear(startViewYear - 1);
                                }}
                                className="p-1 hover:bg-[#F3F4F6] rounded"
                              >
                                <CaretLeft size={16} className="text-[#6B7280]" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStartCurrentView("year");
                                }}
                                className="text-sm font-medium text-[#111827] hover:text-[#1F87FF] px-3 py-1"
                              >
                                {startViewYear}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStartViewYear(startViewYear + 1);
                                }}
                                className="p-1 hover:bg-[#F3F4F6] rounded"
                              >
                                <CaretRight size={16} className="text-[#6B7280]" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStartViewYear(startViewYear - 10);
                                }}
                                className="p-1 hover:bg-[#F3F4F6] rounded"
                              >
                                <CaretLeft size={16} className="text-[#6B7280]" />
                              </button>
                              <span className="text-sm font-medium text-[#111827]">
                                {startViewYear - 5} - {startViewYear + 5}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStartViewYear(startViewYear + 10);
                                }}
                                className="p-1 hover:bg-[#F3F4F6] rounded"
                              >
                                <CaretRight size={16} className="text-[#6B7280]" />
                              </button>
                            </>
                          )}
                        </div>

                        {/* Start Content */}
                        <div className="p-3">
                          {startCurrentView === "month" ? (
                            <div className="grid grid-cols-4 gap-1">
                              {months.map((month, index) => {
                                const monthIndex = index + 1;
                                const isSelected =
                                  cfStartDate &&
                                  dayjs(cfStartDate).year() === startViewYear &&
                                  dayjs(cfStartDate).month() === index;
                                const isCurrentMonth =
                                  dayjs().year() === startViewYear && dayjs().month() === index;

                                return (
                                  <button
                                    key={month}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCfStartSelect(startViewYear, monthIndex);
                                    }}
                                    className={`px-2 py-2 text-sm font-medium rounded-lg transition-colors ${isSelected
                                      ? "bg-[#1F87FF] text-white"
                                      : isCurrentMonth
                                        ? "bg-[#F5FAFF] text-[#1F87FF] hover:bg-[#E0F2FE]"
                                        : "text-[#111827] hover:bg-[#F3F4F6]"
                                      }`}
                                  >
                                    {month}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="grid grid-cols-3 gap-1 max-h-48 overflow-y-auto">
                              {startYearsPeriodPicker.map((year) => {
                                const isSelected =
                                  cfStartDate && dayjs(cfStartDate).year() === year;
                                const isCurrentYear = dayjs().year() === year;

                                return (
                                  <button
                                    key={year}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setStartViewYear(year);
                                      setStartCurrentView("month");
                                    }}
                                    className={`px-2 py-2 text-sm font-medium rounded-lg transition-colors ${isSelected
                                      ? "bg-[#1F87FF] text-white"
                                      : isCurrentYear
                                        ? "bg-[#F5FAFF] text-[#1F87FF] hover:bg-[#E0F2FE]"
                                        : "text-[#111827] hover:bg-[#F3F4F6]"
                                      }`}
                                  >
                                    {year}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* End Date Picker */}
                      <div>
                        {/* End Header */}
                        <div className="flex items-center justify-between p-3 border-b border-[#E5E7EB]">
                          {endCurrentView === "month" ? (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEndViewYear(endViewYear - 1);
                                }}
                                className="p-1 hover:bg-[#F3F4F6] rounded"
                              >
                                <CaretLeft size={16} className="text-[#6B7280]" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEndCurrentView("year");
                                }}
                                className="text-sm font-medium text-[#111827] hover:text-[#1F87FF] px-3 py-1"
                              >
                                {endViewYear}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEndViewYear(endViewYear + 1);
                                }}
                                className="p-1 hover:bg-[#F3F4F6] rounded"
                              >
                                <CaretRight size={16} className="text-[#6B7280]" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEndViewYear(endViewYear - 10);
                                }}
                                className="p-1 hover:bg-[#F3F4F6] rounded"
                              >
                                <CaretLeft size={16} className="text-[#6B7280]" />
                              </button>
                              <span className="text-sm font-medium text-[#111827]">
                                {endViewYear - 5} - {endViewYear + 5}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEndViewYear(endViewYear + 10);
                                }}
                                className="p-1 hover:bg-[#F3F4F6] rounded"
                              >
                                <CaretRight size={16} className="text-[#6B7280]" />
                              </button>
                            </>
                          )}
                        </div>

                        {/* End Content */}
                        <div className="p-3">
                          {endCurrentView === "month" ? (
                            <div className="grid grid-cols-4 gap-1">
                              {months.map((month, index) => {
                                const monthIndex = index + 1;
                                const candidateDate = dayjs(`${endViewYear}-${monthIndex.toString().padStart(2, '0')}`);
                                const isSelected =
                                  cfEndDate &&
                                  dayjs(cfEndDate).year() === endViewYear &&
                                  dayjs(cfEndDate).month() === index;
                                const isCurrentMonth =
                                  dayjs().year() === endViewYear && dayjs().month() === index;

                                // Disable months outside the 12-month window from start date
                                const isDisabled = cfStartDate
                                  ? candidateDate.isBefore(dayjs(cfStartDate)) ||
                                    candidateDate.isAfter(dayjs(cfStartDate).add(11, "month"))
                                  : false;

                                return (
                                  <button
                                    key={month}
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (!isDisabled) {
                                        handleCfEndSelect(endViewYear, monthIndex);
                                      }
                                    }}
                                    className={`px-2 py-2 text-sm font-medium rounded-lg transition-colors ${
                                      isDisabled
                                        ? "text-[#D1D5DB] cursor-not-allowed"
                                        : isSelected
                                          ? "bg-[#1F87FF] text-white"
                                          : isCurrentMonth
                                            ? "bg-[#F5FAFF] text-[#1F87FF] hover:bg-[#E0F2FE]"
                                            : "text-[#111827] hover:bg-[#F3F4F6]"
                                      }`}
                                  >
                                    {month}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="grid grid-cols-3 gap-1 max-h-48 overflow-y-auto">
                              {endYearsPeriodPicker.map((year) => {
                                const isSelected =
                                  cfEndDate && dayjs(cfEndDate).year() === year;
                                const isCurrentYear = dayjs().year() === year;

                                return (
                                  <button
                                    key={year}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEndViewYear(year);
                                      setEndCurrentView("month");
                                    }}
                                    className={`px-2 py-2 text-sm font-medium rounded-lg transition-colors ${isSelected
                                      ? "bg-[#1F87FF] text-white"
                                      : isCurrentYear
                                        ? "bg-[#F5FAFF] text-[#1F87FF] hover:bg-[#E0F2FE]"
                                        : "text-[#111827] hover:bg-[#F3F4F6]"
                                      }`}
                                  >
                                    {year}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Footer with Cancel and Done buttons */}
                    <div className="flex items-center justify-end gap-2 p-3 border-t border-[#E5E7EB]">
                      <div className="w-full flex items-center justify-between">
                        {cfStartDate && cfEndDate ? (
                          <span className="text-sm font-medium text-gray-700">
                            {dayjs(cfStartDate).format('MMM, YYYY')} - {dayjs(cfEndDate).format('MMM, YYYY')}
                          </span>
                        ) : cfStartDate ? (
                          <span className="text-sm font-medium text-gray-500">
                            {dayjs(cfStartDate).format('MMM, YYYY')} - Select end date
                          </span>
                        ) : (
                          <span className="text-sm font-medium text-gray-500">
                            Select date range
                          </span>
                        )}
                      </div>
                      <div className="flex space-x-5">
                        <button
                          type="button"
                          onClick={handleCfCancel}
                          className="px-4 py-2 text-sm font-medium text-[#6B7280] bg-white border border-[#E5E7EB] rounded-lg hover:bg-[#F3F4F6] transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleCfDone}
                          disabled={!cfStartDate || !cfEndDate}
                          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                            cfStartDate && cfEndDate
                              ? "bg-[#1F87FF] text-white hover:bg-[#1a75e0]"
                              : "bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
                          }`}
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Area Chart Section */}
            <div
              className="
              w-full h-fit
              py-4
            "
            >
              <DashboardAreaChart chartData={dataDashboard?.chartData || []} selectedComponent={filter.component} />
            </div>

            <div
              className="flex flex-col w-full h-full bg-white rounded-tl-lg rounded-bl-lg"
            >
              <div
                className="
                flex flex-row items-center justify-between h-fit
                border border-gray-200
                rounded-lg 
                px-6 py-4
              "

              >
                {/* Salary Card */}
                <div
                  className="
                  w-1/5 flex flex-col items-center justify-center space-y-2
                "
                >
                  <div className="w-full flex items-center justify-start space-x-3">
                    <div className="rounded-full flex items-center justify-center text-2xl">
                      <Wallet className="text-green-500" weight="regular" />
                    </div>
                    <p className="text-lg text-gray-600">Salary</p>
                  </div>
                  <div className="w-full flex items-center justify-start space-x-3">
                    <p className="font-semibold text-lg text-gray-600 ps-[20%]">{formatCurrency(advanceData.salary)}</p>
                  </div>
                </div>

                {/* Pipe Dashed Separator */}
                <div
                  className="
                  h-[100px] mx-2
                  border-l 
                  border-dashed 
                  border-gray-300
                "
                ></div>

                {/* SPK Card */}
                <div
                  className="
                  w-1/5 flex flex-col items-center justify-center space-y-2
                "
                >
                  <div className="w-full flex items-center justify-start space-x-3">
                    <div className="rounded-full flex items-center justify-center text-2xl">
                      <Plant className="text-[#FF8800]" weight="regular" />
                    </div>
                    <p className="text-lg text-gray-600">SPK</p>
                  </div>
                  <div className="w-full flex items-center justify-start space-x-3">
                    <p className="font-semibold text-lg text-gray-600 ps-[20%]">{formatCurrency(advanceData.spk)}</p>
                  </div>
                </div>

                {/* Pipe Dashed Separator */}
                <div
                  className="
                  h-[100px] mx-2
                  border-l 
                  border-dashed 
                  border-gray-300
                "
                ></div>

                {/* Loan Card */}
                <div
                  className="
                  w-1/5 flex flex-col items-center justify-center space-y-2
                "
                >
                  <div className="w-full flex items-center justify-start space-x-3">
                    <div className="rounded-full flex items-center justify-center text-2xl">
                      <SuitcaseIcon className="text-[#1F87FF]" weight="regular" />
                    </div>
                    <p className="text-lg text-gray-600">Loan</p>
                  </div>
                  <div className="w-full flex items-center justify-start space-x-3">
                    <p className="font-semibold text-lg text-gray-600 ps-[20%]">{formatCurrency(deductionData.loan)}</p>
                  </div>
                </div>

                {/* Pipe Dashed Separator */}
                <div
                  className="
                  h-[100px] mx-2
                  border-l 
                  border-dashed 
                  border-gray-300
                "
                ></div>

                {/* Loan Card */}
                <div
                  className="
                  w-1/5 flex flex-col items-center justify-center space-y-2
                "
                >
                  <div className="w-full flex items-center justify-start space-x-3">
                    <div className="bg-teal-50 rounded-full flex items-center justify-center text-2xl">
                      <Wallet className="text-teal-500" weight="regular" />
                    </div>
                    <p className="text-lg text-gray-600">Advance Salary</p>
                  </div>
                  <div className="w-full flex items-center justify-start space-x-3">
                    <p className="font-semibold text-lg text-gray-600 ps-[20%]">{formatCurrency(deductionData.advanceSalary)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Benefits Section with Toggle */}
            <div
              className="
              flex items-start justify-start
              w-full h-fit
              mt-6
              border border-gray-200
              rounded-lg 
              px-6 py-6
            "
            >
              <div className="w-1/3 flex flex-col">
                <h1 className="text-2xl font-semibold text-[#1C1C1C80]">Benefits</h1>
                <div className="flex-shrink-0">
                  <div
                    className="relative w-64 h-64 focus:outline-none"
                    tabIndex={-1}
                    style={{ outline: 'none' }}
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart className="outline-none focus:outline-none" tabIndex={-1}>
                        <Pie
                          data={pieChartToggle === 'loan' ? pieChartData : pieChartDataAdvanceSalary}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={100}
                          paddingAngle={0}
                          startAngle={90}
                          endAngle={-270}
                          dataKey="value"
                          onClick={(data, index) => {
                            const clicked = data?.payload || data;
                            if (!clicked || clicked?.name === 'No Data') return;
                            setSelectedPieSlice((prev) => {
                              if (prev && prev.index === index) {
                                return null;
                              }
                              return {
                                index,
                                name: clicked?.name,
                                value: parseFloat(clicked?.value) || 0,
                                paid: parseFloat(clicked?.paid) || 0,
                                pending: parseFloat(clicked?.pending) || 0,
                              };
                            });
                          }}
                        >
                          {(pieChartToggle === 'loan' ? pieChartData : pieChartDataAdvanceSalary).map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={entry.color}
                              tabIndex={-1}
                              onMouseDown={(e) => e.preventDefault()}
                              style={{ cursor: 'pointer', outline: 'none' }}
                            />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    {/* Center label */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                      <p className="text-sm text-gray-500">{pieCenterLabel}</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        {formatCurrency(pieCenterValue)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-[33%] flex flex-col space-y-10">
                {/* Toggle Buttons */}
                <div className="flex bg-[#1C1C1C0D] rounded-full items-center justify-between p-1">
                  <button
                    onClick={() => setPieChartToggle('loan')}
                    className={`
                      px-7 py-1 rounded-full font-medium text-sm text-black transition-all flex items-center gap-2
                      ${pieChartToggle === 'loan' 
                        ? 'bg-white' 
                        : ''
                      }
                    `}
                  >
                    <SuitcaseIcon size={18} weight="fill" />
                    Loan
                  </button>
                  <button
                    onClick={() => setPieChartToggle('advanceSalary')}
                    className={`
                      px-7 py-1 rounded-full font-medium text-sm text-black transition-all flex items-center gap-2
                      ${pieChartToggle === 'advanceSalary' 
                        ? 'bg-white' 
                        : ''
                      }
                    `}
                  >
                    <Wallet size={18} weight="fill" />
                    Advance Salary
                  </button>
                </div>
                <div className="w-[70%] flex flex-col gap-6 flex-1">
                  {/* Stats */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between px-2 border-s-2 border-black">
                      <span className="text-gray-700 font-medium">Paid</span>
                      <span className="text-gray-900 font-semibold">{formatCurrency(totalPaid)}</span>
                    </div>
                    {/* Pipe Dashed Separator */}
                    <div
                      className="
                        w-full
                        border-t
                        border-dashed
                        border-gray-500
                      "
                    ></div>
                    <div className="flex items-center justify-between px-2 border-s-2 border-gray-300">
                      <span className="text-gray-700 font-medium">Pending</span>
                      <span className="text-gray-900 font-semibold">{formatCurrency(totalPending)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-1/3 flex h-full">
                <div className="flex items-start gap-6">
                  {/* Pipe Dashed Separator */}
                  <div
                    className="
                    h-full ms-5
                    border-l 
                    border-dashed 
                    border-gray-300
                  "
                  ></div>
                  <div className="flex flex-col gap-3 min-w-[200px] h-full overflow-y-auto">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-700">All Loans</span>
                    </div>
                    {(pieChartToggle === 'loan' ? pieChartData : pieChartDataAdvanceSalary).map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-sm text-gray-600">
                            {item.name}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(item.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Sidebar To do Tasks */}
          <div
            className="
            flex flex-col items-start justify-start
            w-1/2 h-full
            bg-white
            border-l-2 border-l-gray-200 border-dashed
            rounded-tr-lg rounded-br-lg
          "
          >
            {/* Header */}
            <div
              className="
                w-full h-fit
                p-6 border-b border-gray-200 border-dashed flex items-center justify-between
              "
            >
              <h1
                className="text-2xl font-bold text-gray-700"
              >
                To Do Tasks
              </h1>
              <div className="">
                {/* select options */}
                <div className="relative inline-block" ref={notifPickerRef}>
                  <button
                    type="button"
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="inline-flex items-center px-5 py-1 bg-gray-100 text-black rounded-lg text-base shadow-sm hover:bg-gray-200"
                  >
                    <span className="mr-2">{notifFilter}</span>
                    <CaretDownIcon size={14} className={`${notifDropdownOpen ? 'rotate-180' : ''} transition-transform`} />
                  </button>
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20">
                      {['All Notification', 'Pending', 'Completed'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => { setNotifFilter(opt); setNotifDropdownOpen(false); }}
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${notifFilter === opt ? 'text-blue-600' : 'text-gray-700'}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Points */}
            <div
              className="w-full h-full flex flex-col items-start justify-start p-6 space-y-6 overflow-y-auto"
            >
              {claims.map((claim, index) => {
                if(claim.initials.length === 0){
                  return null;
                }
                return (
                  <div
                    className={`w-full flex flex-col items-start justify-start flex-shrink-0 p-2 border-s-8 
                      ${claim.type == "Attendance" ? "border-[#1C1C1C]": "border-[#0066FE]"} rounded-xl`}
                  >
                    <div
                      key={claim.id}
                      className="flex items-start justify-start p-2 cursor-pointer w-full gap-4 flex-col"
                      onClick={() => handleClaimClick(claim)}
                    >
                      <h1 className="font-semibold text-lg">{claim.type}</h1>
                      <span className="text-gray-700 text-base flex-1">
                        {claim.label} 
                        {claim.initials?.length > 0 && (
                          <span className="text-gray-700 text-base flex-1"> Requests from {
                              claim.initials
                                ?.slice(0, 3)
                                .map(ch => ch)
                                .join(', ')
                            } and another are pending your approval.
                          </span>
                        )}
                      </span>
                      <div className="w-full flex items-center justify-between">
                        {/* Avatar initials from API */}
                        <div className="flex items-center">
                          {claim.initials.slice(0, 3).map((ch, idx) => (
                            <div
                              key={idx}
                              className={`h-8 w-8 rounded-full ${getRandomColor(idx)} text-gray-700 text-sm font-medium flex items-center justify-center ring-2 ring-white ${idx !== 0 ? '-ml-3' : ''}`}
                            >
                              {ch?.charAt(0)?.toUpperCase()}
                            </div>
                          ))}
                          {claim.initials.length > 3 && (
                            <div className="h-8 w-8 rounded-full bg-gray-200 text-gray-700 text-sm font-medium flex items-center justify-center ring-2 ring-white -ml-3">
                              +{claim.initials.length - 3}
                            </div>
                          )}
                        </div>
                        <Link 
                          to={
                            claim.type === "Leave" ? "/leave-approval" : 
                            claim.type === "Attendance" ? "/regularization-attendance" : "/reimbursement"
                          }
                          className="flex items-center justify-center text-[#1F87FF] space-x-2 text-base font-medium">
                          <span className="pt-1">View All</span>
                          <ArrowSquareOut size={23} weight="fill" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;