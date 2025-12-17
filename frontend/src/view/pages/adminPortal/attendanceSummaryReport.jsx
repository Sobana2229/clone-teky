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

  const headerBaseClass =
    "px-6 text-center text-sm font-medium text-[#C1C1C1] border-b border-r border-[#E5E7EB] border-dashed whitespace-nowrap";
  const headerRowSpan2Class = `${headerBaseClass} min-w-[150px]`;
  const headerRowClass = `${headerBaseClass} min-w-[120px]`;
  const tdBaseClass =
    "px-6 text-sm text-gray-900 text-center align-middle border-r border-gray-200 border-dashed";

  /* for movable table */
  const [scrollLeft, setScrollLeft] = useState(0);
  const rightTableRef = useRef(null);
  const [buttonPosition, setButtonPosition] = useState({ top: '50%' });

  const scrollTable = (direction) => {
    if (rightTableRef.current) {
      const scrollAmount = rightTableRef.current.clientWidth * 0.12;
      rightTableRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const scrollLeftAction = () => {
    scrollTable('left');
  };

  const scrollRightAction = () => {
    scrollTable('right');
  };

  const handleScroll = () => {
    if (rightTableRef.current) {
      setScrollLeft(rightTableRef.current.scrollLeft);
    }
  };

  const handleRowMouseEnter = (event) => {
    if (!rightTableRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const containerRect = rightTableRef.current.getBoundingClientRect();
    const relativeTop = rect.top - containerRect.top + rect.height / 2;
    setButtonPosition({ top: `${relativeTop}px` });
  };

  return (
    <div className="w-full h-full bg-[#F9FAFB] flex flex-col overflow-hidden">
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

            {/* Scrollable Table */}
            <div className="max-h-full h-full w-full flex-grow relative">
              <div className="flex min-h-full">
                {/* Left Table - Fixed */}
                <div className="border-r border-gray-300 flex-shrink-0 w-[300px]">
                  <table className="border-collapse w-full">
                    <thead className="bg-[#1C1C1C]">
                      <tr>
                        <th
                          rowSpan={2}
                          className="px-6 text-center text-sm font-medium text-[#C1C1C1] min-w-[300px] border-r border-b border-[#E5E7EB] border-dashed whitespace-nowrap"
                          style={headerRowSpan2Style}
                        >
                          EMPLOYEE
                        </th>
                      </tr>
                      <tr></tr>
                    </thead>
                    <tbody className="bg-white">
                      {reportData.employees.map((employee, index) => (
                        <tr
                          key={employee.id || index}
                          className="border-b border-gray-200 border-dashed hover:bg-gray-50 transition-colors"
                          style={{ height: "60px" }}
                          onMouseEnter={handleRowMouseEnter}
                        >
                          <td className="px-6 text-sm text-gray-700 align-middle border-r border-gray-200 border-dashed">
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

                {/* Right Table - Scrollable Horizontally */}
                <div
                  ref={rightTableRef}
                  onScroll={handleScroll}
                  className="flex-1 overflow-x-auto relative"
                >
                  {/* Left Scroll Button */}
                  <button
                    onClick={scrollLeftAction}
                    className="absolute z-20 bg-gray-200 hover:bg-gray-300 shadow-lg rounded-tl-none rounded-bl-none rounded-lg p-2 px-1 transition-all hover:scale-110"
                    aria-label="Scroll left"
                    style={{
                      left: `${scrollLeft}px`,
                      top: buttonPosition.top,
                      transform: 'translateY(-50%)',
                      pointerEvents: 'auto',
                      transition: 'top 0.2s ease-out'
                    }}
                  >
                    <CaretLeftIcon size={20} weight="bold" className="text-black" />
                  </button>

                  {/* Right Scroll Button */}
                  <button
                    onClick={scrollRightAction}
                    className="absolute z-20 bg-gray-200 hover:bg-gray-300 shadow-lg rounded-tr-none rounded-br-none rounded-lg p-2 px-1 transition-all hover:scale-110"
                    aria-label="Scroll right"
                    style={{
                      right: `${-scrollLeft}px`,
                      top: buttonPosition.top,
                      transform: 'translateY(-50%)',
                      pointerEvents: 'auto',
                      transition: 'top 0.2s ease-out'
                    }}
                  >
                    <CaretRightIcon size={20} weight="bold" className="text-black" />
                  </button>

                  <table className="border-collapse min-w-full">
                    <thead className="bg-[#1C1C1C]">
                      {/* First Header Row - Main Categories */}
                      <tr>
                        <th
                          rowSpan={2}
                          colSpan={1}
                          className={headerRowSpan2Class}
                          style={headerRowSpan2Style}
                        >
                          EXPECTED PAYABLE DAYS
                        </th>
                        <th
                          colSpan={3}
                          className={headerBaseClass}
                          style={headerRowStyle}
                        >
                          PAYABLE DAYS
                        </th>
                        <th
                          rowSpan={2}
                          colSpan={1}
                          className={headerRowSpan2Class}
                          style={headerRowSpan2Style}
                        >
                          EXPECTED WORKING DAYS
                        </th>
                        <th
                          colSpan={3}
                          className={headerBaseClass}
                          style={headerRowStyle}
                        >
                          WORKED DAYS
                        </th>
                        <th
                          colSpan={4}
                          className={headerBaseClass}
                          style={headerRowStyle}
                        >
                          PAID OFF
                        </th>
                        <th
                          colSpan={3}
                          className={`${headerBaseClass} border-[#E5E7EB]`}
                          style={headerRowStyle}
                        >
                          UNPAID OFF
                        </th>
                      </tr>
                      {/* Second Header Row - Sub Categories */}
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
                            className={
                              idx === 12
                                ? `${headerRowClass.replace(
                                    "border-r",
                                    ""
                                  )} border-[#E5E7EB]`
                                : headerRowClass
                            }
                            style={headerRowStyle}
                          >
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {reportData.employees.map((employee, index) => (
                        <tr
                          key={employee.id || index}
                          className="border-b border-gray-200 border-dashed hover:bg-gray-50 transition-colors"
                          style={{ height: "60px" }}
                          onMouseEnter={handleRowMouseEnter}
                        >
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
                              className={
                                idx === 14
                                  ? `${tdBaseClass.replace(
                                      "border-r",
                                      ""
                                    )} border-gray-200`
                                  : tdBaseClass
                              }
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

              {false ? (
                <>
                  {/* Left Scroll Button - Sticky di tepi kiri */}
                  <button
                    onClick={() => scrollTable("left")}
                    className="absolute left-[308px] top-1/2 -translate-y-1/2 z-20 bg-white hover:bg-[#f7faff] shadow-lg rounded-lg p-2 transition-all hover:scale-110"
                    aria-label="Scroll left"
                  >
                    <CaretLeftIcon
                      size={20}
                      weight="bold"
                      className="text-[#6B7280]"
                    />
                  </button>

                  {/* Right Scroll Button - Sticky di tepi kanan */}
                  <button
                    onClick={() => scrollTable("right")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-20 bg-white hover:bg-[#f7faff] shadow-lg rounded-lg p-2 transition-all hover:scale-110"
                    aria-label="Scroll right"
                  >
                    <CaretRightIcon
                      size={20}
                      weight="bold"
                      className="text-[#6B7280]"
                    />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AttendanceSummaryReport;
