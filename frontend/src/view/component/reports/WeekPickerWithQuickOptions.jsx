import { useState, useEffect, useRef } from "react";
import {
  CaretLeft,
  CaretRight,
  CaretDown,
} from "@phosphor-icons/react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";

dayjs.extend(isoWeek);

function WeekPickerWithQuickOptions({
  selectedPeriod,
  onPeriodSelect,
  formatPeriodDisplay,
}) {
  const [showWeekPicker, setShowWeekPicker] = useState(false);
  const [currentView, setCurrentView] = useState("month");
  const [viewYear, setViewYear] = useState(dayjs().year());
  const [viewMonth, setViewMonth] = useState(dayjs().month());
  const weekPickerRef = useRef(null);
  const dropdownRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    right: null,
  });

  const months = [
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
    "Dec",
  ];

  const years = Array.from({ length: 11 }, (_, i) => viewYear - 5 + i);

  const getQuickOptions = () => {
    const currentWeek = dayjs();
    const prevWeek = currentWeek.subtract(1, "week");
    return [
      {
        label: "Previous Week",
        value: prevWeek.startOf("isoWeek").format("YYYY-MM-DD"),
        date: prevWeek.startOf("isoWeek"),
      },
      {
        label: "Current Week",
        value: currentWeek.startOf("isoWeek").format("YYYY-MM-DD"),
        date: currentWeek.startOf("isoWeek"),
      },
    ];
  };

  useEffect(() => {
    if (showWeekPicker && weekPickerRef.current) {
      const updatePosition = () => {
        if (weekPickerRef.current) {
          const rect = weekPickerRef.current.getBoundingClientRect();
          const dropdownWidth = 320; // w-80 = 320px
          const viewportWidth = window.innerWidth;
          const spaceOnRight = viewportWidth - rect.right;
          const spaceOnLeft = rect.left;

          // Check if dropdown will be cut off on the right
          if (spaceOnRight < dropdownWidth && spaceOnLeft >= dropdownWidth) {
            // Open to the left (using right positioning)
            setDropdownPosition({
              top: rect.bottom + 8,
              left: null,
              right: viewportWidth - rect.right,
            });
          } else {
            // Open to the right (default, using left positioning)
            setDropdownPosition({
              top: rect.bottom + 8,
              left: rect.left,
              right: null,
            });
          }
        }
      };

      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);

      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [showWeekPicker]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        showWeekPicker &&
        weekPickerRef.current &&
        dropdownRef.current &&
        !weekPickerRef.current.contains(event.target) &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowWeekPicker(false);
        setCurrentView("month");
      }
    };

    if (showWeekPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showWeekPicker]);

  const getWeeksInMonth = (year, month) => {
    const startOfMonth = dayjs(`${year}-${String(month + 1).padStart(2, "0")}-01`);
    const endOfMonth = startOfMonth.endOf("month");
    const startDate = startOfMonth.startOf("isoWeek");
    const endDate = endOfMonth.endOf("isoWeek");
    
    const weeks = [];
    let currentWeekStart = startDate;
    
    while (currentWeekStart.isBefore(endDate) || currentWeekStart.isSame(endDate, "day")) {
      const weekEnd = currentWeekStart.endOf("isoWeek");
      weeks.push({
        start: currentWeekStart,
        end: weekEnd,
      });
      currentWeekStart = currentWeekStart.add(1, "week");
    }
    
    return weeks;
  };

  const handleWeekSelect = (weekStart) => {
    onPeriodSelect(weekStart.format("YYYY-MM-DD"));
    setShowWeekPicker(false);
    setCurrentView("month");
  };

  const handleQuickSelect = (value) => {
    onPeriodSelect(value);
    setShowWeekPicker(false);
  };

  const quickOptions = getQuickOptions();

  const weeks = getWeeksInMonth(viewYear, viewMonth);

  return (
    <div className="relative" ref={weekPickerRef}>
      <button
        type="button"
        onClick={() => {
          setShowWeekPicker(!showWeekPicker);
          if (selectedPeriod) {
            const selectedDate = dayjs(selectedPeriod);
            setViewYear(selectedDate.year());
            setViewMonth(selectedDate.month());
          }
        }}
        className="appearance-none cursor-pointer rounded-lg border border-transparent bg-transparent px-0 py-0 pr-0 text-sm font-semibold text-[#6B7280] focus:outline-none flex items-center gap-2"
      >
        <span className="font-semibold text-[#6B7280]">
          {formatPeriodDisplay(selectedPeriod)}
        </span>
        <CaretDown
          size={10}
          className={`transition-transform text-[#9CA3AF] ${
            showWeekPicker ? "rotate-180" : ""
          }`}
        />
      </button>

      {showWeekPicker && (
        <div
          ref={dropdownRef}
          className="fixed bg-white border border-[#E5E7EB] rounded-lg shadow-lg z-[9999] w-80"
          style={{
            top: `${dropdownPosition.top}px`,
            ...(dropdownPosition.right !== null
              ? { right: `${dropdownPosition.right}px`, left: "auto" }
              : { left: `${dropdownPosition.left}px`, right: "auto" }),
          }}
        >
          {/* Quick Options: Previous Week & Current Week */}
          <div className="p-2 border-b border-[#E5E7EB] grid grid-cols-2 gap-2">
            {quickOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleQuickSelect(option.value)}
                className={`text-center px-3 py-2 text-sm rounded-md hover:bg-[#F3F4F6] transition-colors ${
                  selectedPeriod === option.value
                    ? "bg-[#F5FAFF] text-[#1F87FF]"
                    : "text-[#111827]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB]">
            {currentView === "month" ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (viewMonth === 0) {
                      setViewYear(viewYear - 1);
                      setViewMonth(11);
                    } else {
                      setViewMonth(viewMonth - 1);
                    }
                  }}
                  className="p-1 hover:bg-[#F3F4F6] rounded"
                >
                  <CaretLeft size={16} className="text-[#6B7280]" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView("year")}
                  className="text-sm font-medium text-[#111827] hover:text-[#1F87FF] px-3 py-1"
                >
                  {months[viewMonth]} {viewYear}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (viewMonth === 11) {
                      setViewYear(viewYear + 1);
                      setViewMonth(0);
                    } else {
                      setViewMonth(viewMonth + 1);
                    }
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
                  onClick={() => setViewYear(viewYear - 10)}
                  className="p-1 hover:bg-[#F3F4F6] rounded"
                >
                  <CaretLeft size={16} className="text-[#6B7280]" />
                </button>
                <span className="text-sm font-medium text-[#111827]">
                  {viewYear - 5} - {viewYear + 5}
                </span>
                <button
                  type="button"
                  onClick={() => setViewYear(viewYear + 10)}
                  className="p-1 hover:bg-[#F3F4F6] rounded"
                >
                  <CaretRight size={16} className="text-[#6B7280]" />
                </button>
              </>
            )}
          </div>

          {/* Content */}
          <div className="p-4 max-h-64 overflow-y-auto">
            {currentView === "month" ? (
              <div className="space-y-2">
                {weeks.map((week, index) => {
                  const weekStart = week.start;
                  const weekEnd = week.end;
                  const isSelected =
                    selectedPeriod &&
                    dayjs(selectedPeriod).isSame(weekStart, "day");
                  const isCurrentWeek =
                    dayjs().startOf("isoWeek").isSame(weekStart, "day");

                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleWeekSelect(weekStart)}
                      className={`w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left ${
                        isSelected
                          ? "bg-[#1F87FF] text-white"
                          : isCurrentWeek
                          ? "bg-[#F5FAFF] text-[#1F87FF] hover:bg-[#E0F2FE]"
                          : "text-[#111827] hover:bg-[#F3F4F6]"
                      }`}
                    >
                      {weekStart.format("DD MMM")} - {weekEnd.format("DD MMM YYYY")}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {years.map((year) => {
                  const isSelected =
                    selectedPeriod && dayjs(selectedPeriod).year() === year;
                  const isCurrentYear = dayjs().year() === year;

                  return (
                    <button
                      key={year}
                      type="button"
                      onClick={() => {
                        setViewYear(year);
                        setViewMonth(dayjs(selectedPeriod || dayjs()).month());
                        setCurrentView("month");
                      }}
                      className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        isSelected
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
      )}
    </div>
  );
}

export default WeekPickerWithQuickOptions;

