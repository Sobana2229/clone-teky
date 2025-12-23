import React, { useState, forwardRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { CalendarBlank } from "@phosphor-icons/react";

/* ---------------- Custom Input ---------------- */
/* ---------------- Custom Input ---------------- */
/* ---------------- Custom Input ---------------- */
const CustomInput = forwardRef(
  ({ value, onClick, placeholder, isBorderLeft, borderColor, isInvalid }, ref) => {
    const getBorderColor = () => {
      if (borderColor === "red-td-500") return "#dc2626";
      if (borderColor === "#DC2626") return "#dc2626";
      if (borderColor === "#1C1C1C") return "#1C1C1C";
      return borderColor || "#d1d5db";
    };

    return (
      <div
        ref={ref}
        onClick={onClick}
        className="relative w-full"
        style={{
          borderLeft: isBorderLeft ? `7px solid ${getBorderColor()}` : "none",
          borderTop: `${isInvalid ? '2px' : '1px'} solid ${isInvalid ? '#DC2626' : '#d1d5db'}`,
          borderRight: `${isInvalid ? '2px' : '1px'} solid ${isInvalid ? '#DC2626' : '#d1d5db'}`,
          borderBottom: `${isInvalid ? '2px' : '1px'} solid ${isInvalid ? '#DC2626' : '#d1d5db'}`,
          borderRadius: "6px",
          height: "42px",
        }}
      >
        <input
          type="text"
          value={value || ""}
          placeholder={placeholder}
          readOnly
          className="w-full h-full px-3 pr-10 bg-white text-sm text-gray-900 cursor-pointer focus:outline-none"
          style={{ 
            border: "none", 
            borderRadius: "6px",
          }}
        />

        <CalendarBlank
          size={18}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
      </div>
    );
  }
);

/* ---------------- Custom Date Picker ---------------- */
const CustomDatePicker = ({
  selected,
  onChange,
  placeholder = "dd-mm-yyyy",
  isBorderLeft = false,
  borderColor = "#d1d5db",
  minDate = null,
  maxDate = null,
  dateFormat = "dd/MM/yyyy",
}) => {
  const [showMonthGrid, setShowMonthGrid] = useState(false);
  const [showYearGrid, setShowYearGrid] = useState(false);
  const [yearRangeStart] = useState(new Date().getFullYear() - 10);

  const months = [
    "January", "February", "March",
    "April", "May", "June",
    "July", "August", "September",
    "October", "November", "December",
  ];

  const getYears = () => {
    let years = [];
    for (let i = yearRangeStart; i < yearRangeStart + 20; i++) {
      years.push(i);
    }
    return years;
  };

  return (
    <>
      <style>{`
        .react-datepicker-wrapper,
        .react-datepicker__input-container {
          width: 100%;
        }

        .custom-calendar {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Ubuntu, Cantarell, sans-serif;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 16px;
          background: #fff;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
        }

        .custom-header {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          margin-bottom: 12px;
          position: relative;
          padding: 12px 8px;
          background: #ffffff;
        }

        .nav-btn {
          border: none;
          background: transparent;
          font-size: 20px;
          cursor: pointer;
          color: #d1d5db;
        }

        .nav-btn:hover {
          color: #6b7280;
        }

        .header-center-combined {
          display: flex;
          justify-content: center;
          gap: 6px;
          font-size: 18px;
          font-weight: 600;
          color: #111827;
          align-items: center;
          line-height: 1.2;
        }

        .month-part,
        .year-part {
          cursor: pointer;
        }

        .month-part:hover,
        .year-part:hover {
          text-decoration: underline;
        }

        .month-grid {
          position: absolute;
          top: 42px;
          left: 0;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          padding: 8px;
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          z-index: 1000;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
        }

        .month-grid-item {
          padding: 8px 12px;
          text-align: center;
          cursor: pointer;
          border-radius: 6px;
          white-space: nowrap;
        }

        .month-grid-item:hover {
          background-color: #f3f4f6;
        }

        .month-grid-item.selected {
          background-color: #2563eb;
          color: #fff;
        }

        .year-grid {
          position: absolute;
          top: 42px;
          left: 0;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          padding: 8px;
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          z-index: 1000;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
        }

        .year-grid-item {
          padding: 6px;
          text-align: center;
          cursor: pointer;
          border-radius: 6px;
        }

        .year-grid-item:hover {
          background-color: #f3f4f6;
        }

        .year-grid-item.selected {
          background-color: #2563eb;
          color: #fff;
        }

        .react-datepicker__day-names,
        .react-datepicker__week {
          display: flex;
          justify-content: space-between;
        }

        .react-datepicker__day-name {
          width: 36px;
          font-size: 12px;
          color: #9ca3af;
          text-align: center;
        }

        .react-datepicker__day {
          width: 36px;
          height: 36px;
          line-height: 36px;
          margin: 2px 0;
          border-radius: 50% !important;
          font-size: 14px;
          text-align: center;
          cursor: pointer;
        }

        .react-datepicker__day:hover {
          background-color: #f3f4f6 !important;
        }

        .react-datepicker__day--selected,
        .react-datepicker__day--keyboard-selected {
          background-color: #2563eb !important;
          color: #fff !important;
          font-weight: 600;
        }

        .react-datepicker__day--today {
          font-weight: 600;
          color: #2563eb;
        }

        .react-datepicker__day--outside-month,
        .react-datepicker__day--disabled {
          color: #d1d5db;
          pointer-events: none;
        }

        .react-datepicker-popper {
          z-index: 9999;
        }

        .react-datepicker__header {
          background-color: transparent !important;
          border-bottom: none !important;
          padding: 0 !important;
        }

        .react-datepicker__header--custom {
          height: auto !important;
          overflow: visible !important;
        }
      `}</style>

      <DatePicker
        selected={selected}
        onChange={onChange}
        dateFormat={dateFormat}
        placeholderText={placeholder}
        customInput={
          <CustomInput 
            placeholder={placeholder}
            isBorderLeft={isBorderLeft} 
            borderColor={borderColor} 
          />
        }
        minDate={minDate}
        maxDate={maxDate}
        showPopperArrow={false}
        calendarClassName="custom-calendar"
        popperPlacement="bottom-start"
        renderCustomHeader={({
          date,
          changeMonth,
          changeYear,
          decreaseMonth,
          increaseMonth,
        }) => (
          <div className="custom-header">
            <button onClick={decreaseMonth} className="nav-btn">
              &lt;
            </button>

            <div className="header-center-combined">
              <span
                className="month-part"
                onClick={() => {
                  setShowMonthGrid(!showMonthGrid);
                  setShowYearGrid(false);
                }}
              >
                {months[date.getMonth()]}
              </span>
              <span
                className="year-part"
                onClick={() => {
                  setShowYearGrid(!showYearGrid);
                  setShowMonthGrid(false);
                }}
              >
                {date.getFullYear()}
              </span>
            </div>

            <button onClick={increaseMonth} className="nav-btn">
              &gt;
            </button>

            {showMonthGrid && (
              <div className="month-grid">
                {months.map((m, idx) => (
                  <div
                    key={m}
                    className={`month-grid-item ${idx === date.getMonth() ? "selected" : ""}`}
                    onClick={() => {
                      changeMonth(idx);
                      setShowMonthGrid(false);
                    }}
                  >
                    {m}
                  </div>
                ))}
              </div>
            )}

            {showYearGrid && (
              <div className="year-grid">
                {getYears().map((y) => (
                  <div
                    key={y}
                    className={`year-grid-item ${y === date.getFullYear() ? "selected" : ""}`}
                    onClick={() => {
                      changeYear(y);
                      setShowYearGrid(false);
                    }}
                  >
                    {y}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      />
    </>
  );
};

export default CustomDatePicker;