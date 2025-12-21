import { useState, useEffect, useRef } from "react";
import {
  Calendar,
  CaretLeft,
  CaretRight,
  CaretLeftIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import WeekPickerWithQuickOptions from "../../component/reports/WeekPickerWithQuickOptions";
import authStoreManagements from "../../../store/tdPayroll/auth";
import attendanceSummaryStore from "../../../store/tdPayroll/attendanceSummary";
import PeriodPickerWithQuickOptions from "../../component/reports/PeriodPickerWithQuickOptions";

dayjs.extend(isoWeek);

function AttendanceSummaryReport() {
  const { user } = authStoreManagements();
  const { loading, dataAttendanceSummary, fetchAttendanceSummary } = attendanceSummaryStore();
  const today = dayjs();
  const [selectedPeriod, setSelectedPeriod] = useState(
    today.format("YYYY-MM")
  );

  // Mock data - replace with actual API call
  const [reportData, setReportData] = useState({
    organizationName: user?.organization?.organizationDetail?.name || "Emaar 4",
    startDate: today.startOf("month"),
    endDate: today.endOf("month"),
    employees: false ? [
      {
        id: 1,
        name: "Mubeen - TEK232",
        initials: "M",
        expectedPayableDays: 7,
        payableDays: {
          workedDays: 3.5,
          paidOff: 2,
          total: 5.5,
        },
        expectedWorkingDays: 5,
        workedDays: {
          present: 3.5,
          onDuty: 0,
          total: 3.5,
        },
        paidOff: {
          leave: 0,
          holidays: 0,
          weekend: 2,
          total: 2,
        },
        unpaidOff: {
          leave: 0.5,
          absent: 1,
          total: 1.5,
        },
      },
      {
        id: 2,
        name: "Vabik - 7564646",
        initials: "V",
        expectedPayableDays: 7,
        payableDays: {
          workedDays: 3,
          paidOff: 4,
          total: 7,
        },
        expectedWorkingDays: 5,
        workedDays: {
          present: 5,
          onDuty: 0,
          total: 5,
        },
        paidOff: {
          leave: 1,
          holidays: 1,
          weekend: 2,
          total: 4,
        },
        unpaidOff: {
          leave: 0,
          absent: 0,
          total: 0,
        },
      },
      {
        id: 3,
        name: "Vabik - 46575654",
        initials: "V",
        expectedPayableDays: 7,
        payableDays: {
          workedDays: 5.5,
          paidOff: 1,
          total: 6.5,
        },
        expectedWorkingDays: 6,
        workedDays: {
          present: 5.5,
          onDuty: 0,
          total: 5.5,
        },
        paidOff: {
          leave: 0,
          holidays: 0,
          weekend: 1,
          total: 1,
        },
        unpaidOff: {
          leave: 0,
          absent: 0.5,
          total: 0.5,
        },
      },
      {
        id: 4,
        name: "Ijlal - TEK234",
        initials: "I",
        expectedPayableDays: 7,
        payableDays: {
          workedDays: 5,
          paidOff: 2,
          total: 7,
        },
        expectedWorkingDays: 5,
        workedDays: {
          present: 5,
          onDuty: 0,
          total: 5,
        },
        paidOff: {
          leave: 0,
          holidays: 0,
          weekend: 2,
          total: 2,
        },
        unpaidOff: {
          leave: 0,
          absent: 0,
          total: 0,
        },
      },
      {
        id: 5,
        name: "fsfrfdf - ffa",
        initials: "F",
        expectedPayableDays: 7,
        payableDays: {
          workedDays: 0,
          paidOff: 7,
          total: 7,
        },
        expectedWorkingDays: 5,
        workedDays: {
          present: 2.5,
          onDuty: 0,
          total: 2.5,
        },
        paidOff: {
          leave: 3,
          holidays: 2,
          weekend: 2,
          total: 7,
        },
        unpaidOff: {
          leave: 0,
          absent: 0,
          total: 0,
        },
      },
    ] : [],
  });

  useEffect(() => {
    // TODO: Fetch data from API based on selectedPeriod
    // const fetchReportData = async () => {
    //   const access_token = localStorage.getItem("accessToken");
    //   // API call here
    // };
    // fetchReportData();
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) return;

    const periodDate = dayjs(selectedPeriod);
    const startDate = periodDate.startOf("month");
    const endDate = periodDate.endOf("month");

    const apiDate = {
      startDate: startDate.format("DD-MMM-YYYY"),
      endDate: endDate.format("DD-MMM-YYYY"),
    };

    const fetchData = async () => {
      const payload = await fetchAttendanceSummary(accessToken, apiDate, "");
      if (!payload) return;

      setReportData((prev) => ({
        ...prev,
        startDate: dayjs(payload?.startDate, "DD-MMM-YYYY", true).isValid()
          ? dayjs(payload.startDate, "DD-MMM-YYYY")
          : startDate,
        endDate: dayjs(payload?.endDate, "DD-MMM-YYYY", true).isValid()
          ? dayjs(payload.endDate, "DD-MMM-YYYY")
          : endDate,
        employees: Array.isArray(payload?.employees) ? payload.employees : prev.employees,
      }));
    };

    fetchData();
  }, [selectedPeriod]);

  const handlePeriodSelect = (period) => {
    setSelectedPeriod(period);
    const periodDate = dayjs(period);
    const startDate = periodDate.startOf("month");
    const endDate = periodDate.endOf("month");
    setReportData((prev) => ({
      ...prev,
      startDate,
      endDate,
    }));
  };

  const formatPeriodDisplay = (period) => {
    if (!period) return "Select Month";
    const periodDate = dayjs(period);
    const currentMonth = dayjs().startOf("month");
    const prevMonth = currentMonth.subtract(1, "month");

    if (periodDate.startOf('month').isSame(prevMonth, 'day')) {
      return "Previous Month";
    }
    if (periodDate.startOf('month').isSame(currentMonth, 'day')) {
      return "Current Month";
    }
    return periodDate.startOf('month').format('MMMM YYYY');
  };

  const handlePreviousPeriod = () => {
    const newPeriod = dayjs(selectedPeriod)
      .subtract(1, "month")
      .startOf("month")
      .format("YYYY-MM");
    handlePeriodSelect(newPeriod);
  };

  const handleNextPeriod = () => {
    const newPeriod = dayjs(selectedPeriod)
      .add(1, "month")
      .startOf("month")
      .format("YYYY-MM");
    handlePeriodSelect(newPeriod);
  };

  const formatDateRange = (startDate, endDate) => {
    return `${startDate.format("DD-MMM-YYYY")} - ${endDate.format(
      "DD-MMM-YYYY"
    )}`;
  };

  const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Table header styles
  const headerRowSpan2Style = {
    height: "72px",
    lineHeight: "72px",
    paddingTop: "16px",
    paddingBottom: "16px",
  };

  const headerRowStyle = {
    height: "36px",
    lineHeight: "36px",
    paddingTop: "8px",
    paddingBottom: "8px",
  };

  const headerBaseClass = `
    h-12
    w-'auto'
    bg-black 
    text-white font-normal text-sm tracking-widest text-center uppercase 
    px-4 
    border-b border-r border-gray-300 border-dashed`

  const headerRowSpan2Class = `
    h-12
    w-44
    bg-black 
    text-white font-normal text-sm tracking-widest text-center uppercase 
    px-4 
    border-r border-gray-300 border-dashed`;

  const headerRowClass = `
    h-16
    w-44 
    bg-black 
    text-white font-normal text-xs tracking-widest text-right uppercase 
    px-4 
    border-r border-gray-300 border-dashed`;

  const tdBaseClass =
    "px-6 text-sm text-gray-900 text-center align-middle border-r border-gray-200 border-dashed";

  // ============ new scrollable table ==============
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
      <div className="flex-shrink-0 sticky top-0 z-20 bg-[#F9FAFB]">
        <div className="w-full flex items-center justify-between h-16 px-6 border-b border-[#E5E7EB] bg-white">
          <h1 className="text-xl font-medium text-[#111827]">Reports</h1>
          <div className="flex items-center gap-2 relative z-30">
            <div className="flex items-center gap-2 px-3 py-2 border border-[#E5E7EB] rounded-md bg-white">
              <Calendar size={16} className="text-[#6B7280]" />
              <PeriodPickerWithQuickOptions
                selectedPeriod={selectedPeriod}
                onPeriodSelect={handlePeriodSelect}
                formatPeriodDisplay={formatPeriodDisplay}
              />
            </div>
          </div>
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
                <h3 className="text-xl font-regular text-[#1F2937] mb-4">
                  Attendance Summary Report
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
                          <tr>

                            <th
                              rowSpan={2}
                              className="
                                h-28
                                w-44
                                bg-black 
                                text-white font-normal text-sm tracking-widest text-left uppercase
                                px-6 
                                border-r border-gray-300 border-dashed">
                              EMPLOYEE
                            </th>

                          </tr>
                        </thead>
                      </table>
                    </div>

                    {/* Body Wrapper */}
                    <table className="w-full border-separate border-spacing-0">
                      <tbody>
                        
                        {reportData.employees.map((employee, index) => (
                          <tr key={index} className="transition-all duration-150 ease-in-out">
                            <td className="
                                h-[58px]
                                w-28
                                px-4 py-3 
                                text-black text-sm whitespace-nowrap 
                                border-b border-r border-gray-300 border-dashed"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[#E0F2FE] flex items-center justify-center text-sm font-medium text-[#1F87FF]">
                                  {employee.initials ||
                                    getInitials(employee.name)}
                                </div>
                                <span>
                                  {employee.name.includes(" - ") ? (
                                    <>
                                      {employee.name.split(" - ")[0]}
                                      <span className="text-[#6B7280]">
                                        {" "}
                                        - {employee.name.split(" - ")[1]}
                                      </span>
                                    </>
                                  ) : (
                                    employee.name
                                  )}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}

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

                              {/* First Header Row - Main Categories */}
                              <th
                                rowSpan={2}
                                colSpan={1}
                                className={headerRowSpan2Class}
                              >
                                EXPECTED PAYABLE DAYS
                              </th>
                              <th
                                colSpan={3}
                                className={headerBaseClass}
                              >
                                PAYABLE DAYS
                              </th>
                              <th
                                rowSpan={2}
                                colSpan={1}
                                className={headerRowSpan2Class}
                              >
                                EXPECTED WORKING DAYS
                              </th>
                              <th
                                colSpan={3}
                                className={headerBaseClass}
                              >
                                WORKED DAYS
                              </th>
                              <th
                                colSpan={4}
                                className={headerBaseClass}
                              >
                                PAID OFF
                              </th>
                              <th
                                colSpan={3}
                                className={headerBaseClass.replace('border-r', '')}
                              >
                                UNPAID OFF
                              </th>
                            </tr>

                            {/* Second Row - Sub Headers */}
                            <tr>
                              {[
                                "WORKED DAYS",
                                "PAID OFF",
                                "TOTAL",
                                "PRESENT",
                                "ON DUTY",
                                "TOTAL",
                                "LEAVE",
                                "HOLIDAYS",
                                "WEEKEND",
                                "TOTAL",
                                "LEAVE",
                                "ABSENT",
                                "TOTAL",
                              ].map((label, idx) => (
                                <th
                                  key={idx}
                                  colSpan={1}
                                  className={idx === 12 ? headerRowClass.replace('border-r', '') : headerRowClass}
                                >
                                  {label}
                                </th>
                              ))}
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
                            {reportData.employees.map((employee, index) => (
                              <tr key={employee.id || index} >
                                {[
                                  employee.expectedPayableDays,
                                  employee.payableDays.workedDays,
                                  employee.payableDays.paidOff,
                                  employee.payableDays.total,
                                  employee.expectedWorkingDays,
                                  employee.workedDays.present,
                                  employee.workedDays.onDuty,
                                  employee.workedDays.total,
                                  employee.paidOff.leave,
                                  employee.paidOff.holidays,
                                  employee.paidOff.weekend,
                                  employee.paidOff.total,
                                  employee.unpaidOff.leave,
                                  employee.unpaidOff.absent,
                                  employee.unpaidOff.total,
                                ].map((value, idx) => (
                                  <td
                                    key={idx}
                                    className="
                                    h-[58px]
                                    w-44 
                                    px-4 py-3 
                                    text-black text-right text-sm whitespace-nowrap 
                                    border-b border-r border-gray-300 border-dashed"
                                  >
                                    {value}
                                  </td>
                                ))}
                              </tr>
                            ))}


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

export default AttendanceSummaryReport;
