const Busboy = require('busboy');
const csv = require('csv-parser');
const { Readable } = require('stream');
const crypto = require('crypto');

const parseTimeToMinutes = (timeStr) => {
    if (!timeStr || timeStr === '-' || timeStr === '00:00') return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
}
  
const formatMinutes = (mins) => {
    const h = Math.floor(mins / 60).toString().padStart(2, '0');
    const m = (mins % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
}

const convertTimeStringToDays = (timeStr, defaultWorkHour) => {
    const minutes = parseTimeToMinutes(timeStr);
    return +(minutes / defaultWorkHour).toFixed(1);
};

const compareNetTotalDays = (green, red) => {
    const greenMinutes = parseTimeToMinutes(green);
    const redMinutes = parseTimeToMinutes(red);
    let compare = greenMinutes - redMinutes;
    let result = {}
    if(compare < 0){
        result.compare = "red"
    }else{
        result.compare = "green"
    }
    let formating = formatMinutes(Math.abs(compare));
    result.formating = formating
    return result
};

const getIdFromUrl = (url) => {
    const urlObj = new URL(url);
    const checking = urlObj.searchParams.get('filename');
    if(checking){
        return checking;
    }else{
        return "-1"
    }
}

const formatToOrgDate = (dateStr) => {
  const [day, month, year] = dateStr.split('/');
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", 
                      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthIndex = parseInt(month, 10) - 1;
  return `${day}-${monthNames[monthIndex]}-${year}`;
}

const formatToISOWithOffset = (dateString) => {
  const date = new Date(dateString);
  const adjustedDate = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const isoWithOffset = adjustedDate.toISOString().replace(/\.\d{3}Z$/, '+08:00');
  return isoWithOffset;
};

const getUTCOffset =(timeZone) => {
  const date = new Date();
  const options = { timeZone, timeZoneName: 'short' };
  const formatter = new Intl.DateTimeFormat('en-US', options);
  const parts = formatter.formatToParts(date);
  const timeZoneName = parts.find(p => p.type === 'timeZoneName').value;
  const match = timeZoneName.match(/GMT([+-]\d+)/);
  return match ? Number(match[1]) : null;
}

const parseCSVFromRequest = (req) => {
  return new Promise((resolve, reject) => {
    const busboy = Busboy({ headers: req.headers });
    let csvData = [];
    let fileName = '';
    
    busboy.on('file', (fieldname, file, info) => {
      fileName = info.filename;
      // console.log(`Receiving file: ${fileName}`);
      
      file
        .pipe(csv())
        .on('data', (row) => {
          csvData.push(row);
        })
        .on('end', () => {
          resolve({ csvData, fileName });
        })
        .on('error', (error) => {
          reject(error);
        });
    });
    
    busboy.on('error', (error) => {
      reject(error);
    });
    
    req.pipe(busboy);
  });
}

const generateLoanNumber = async (organizationUuid, isSalaryAdvance = false, transaction = null) => {
  const { Loan } = require('../src/database/models');
  const { Op } = require('sequelize');
  const prefix = isSalaryAdvance ? "ADSA-" : "LOAN-";
  const baseLength = 6; // Base length 6 digits
  
  // ✅ FIX: Use Sequelize ORM to get all loan numbers, then find max in JavaScript
  // This avoids SQL casting issues and handles edge cases better
  const loans = await Loan.findAll({
    where: {
      organizationUuid,
      loanNumber: { [Op.like]: `${prefix}%` }
    },
    attributes: ['loanNumber'],
    transaction
  });
  
  let maxNum = 0;
  
  for (const loan of loans) {
    const numPart = loan.loanNumber.replace(prefix, '');
    // Only consider valid numeric parts (6-7 digits, no timestamps)
    if (/^\d{1,7}$/.test(numPart)) {
      const num = parseInt(numPart, 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }

  let nextNumber = maxNum + 1;
  let currentLength = baseLength;
  
  // If reached 999999, expand to 7 digits
  if (nextNumber > 999999) {
    currentLength = 7;
  }
  
  const loanNumber = `${prefix}${String(nextNumber).padStart(currentLength, '0')}`;
  return loanNumber;
}

const getEmployerContributionRate = (monthlySalary) => {
  if (monthlySalary <= 500) {
    return { rate: 0, fixedAmount: 57.50 };
  } else if (monthlySalary > 500 && monthlySalary <= 1500) {
    return { rate: 10.5, fixedAmount: 0, minAmount: 57.50 };
  } else if (monthlySalary > 1500 && monthlySalary <= 2800) {
    return { rate: 9.5, fixedAmount: 0 };
  } else {
    return { rate: 8.5, fixedAmount: 0 };
  }
};

const createWeekendScheduleData = (weekendSchedule, shiftUuid, organizationUuid) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weeks = ['All', '1st', '2nd', '3rd', '4th', '5th'];
  const scheduleData = [];
  for (const day of days) {
    const dayData = weekendSchedule[day] || {};
    for (const week of weeks) {
      const value = dayData[week];
      if (value && value !== false) {
        scheduleData.push({
          organizationUuid,
          shiftUuid,
          dayOfWeek: day,
          weekNumber: week,
          scheduleType: value === true ? 'Full Day' : value
        });
      }
    }
  }
  
  return scheduleData;
};

const updateStepCompletion = (currentStep, completedStepType) => {
  if (completedStepType === 1) {
    return Math.max(currentStep, 1);
  } else if (completedStepType === 2) {
    if (currentStep === 2) {
      return 3;
    }
    return Math.max(currentStep, 2);
  } else if (completedStepType === 3) {
    if (currentStep >= 2) {
      return Math.max(currentStep, 3);
    } else if (currentStep >= 1) {
      return Math.max(currentStep, 2);
    } else {
      return Math.max(currentStep, 1);
    }
  }

  return currentStep;
};

const convertDecimalToHHMM = (decimalHours) => {
  if (!decimalHours || decimalHours === 0) return '00:00';
  
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
};

const calculateUnexcusedAbsentDays = (attendanceData) => {
  let unexcusedAbsentDays = 0;
  
  Object.entries(attendanceData).forEach(([date, dayData]) => {
    // Count absent days yang bukan karena leave/holiday
    if (dayData.status === 'absent' && !dayData.isLeave && !dayData.isHoliday) {
      unexcusedAbsentDays += 1;
    }
  });
  
  return unexcusedAbsentDays;
};

/**
 * Check if there's an existing payrun for the given date's month
 * @param {string} organizationUuid - Organization UUID
 * @param {string|Date} date - Date to check (can be string or Date object)
 * @param {Object} transaction - Sequelize transaction (optional)
 * @returns {Promise<Object>} - { hasPayrun: boolean, payrunStatus: string|null, payrunUuid: string|null, periodMonth: string|null }
 */
const checkPayrunForMonth = async (organizationUuid, date, transaction = null) => {
  const { Payrun } = require('../src/database/models');
  const dayjs = require('dayjs');
  const { Op } = require('sequelize');
  
  // Get all payruns for this organization (paid, draft, or paymentDue)
  const payruns = await Payrun.findAll({
    where: {
      organizationUuid,
      status: { [Op.in]: ['paid', 'draft', 'paymentDue'] }
    },
    attributes: ['uuid', 'status', 'paymentDate'],
    order: [['createdAt', 'DESC']],
    transaction
  });
  
  // Check if any payrun's period month matches the selected date's month
  const selectedDate = dayjs(date);
  const selectedMonthYear = selectedDate.format('YYYY-MM');
  
  for (const payrun of payruns) {
    if (!payrun.paymentDate) continue;
    
    const paymentDate = dayjs(payrun.paymentDate);
    // Period month = paymentDate - 1 month (because paymentDate is usually in the next month)
    const periodMonth = paymentDate.subtract(1, 'month');
    const periodMonthYear = periodMonth.format('YYYY-MM');
    
    // If period month matches selected month, block
    if (periodMonthYear === selectedMonthYear) {
      return {
        hasPayrun: true,
        payrunStatus: payrun.status,
        payrunUuid: payrun.uuid,
        periodMonth: periodMonth.format('MMMM YYYY')
      };
    }
  }
  
  return {
    hasPayrun: false,
    payrunStatus: null,
    payrunUuid: null,
    periodMonth: null
  };
};

module.exports = {
    parseTimeToMinutes,
    formatMinutes,
    convertTimeStringToDays,
    compareNetTotalDays,
    getIdFromUrl,
    formatToOrgDate,
    formatToISOWithOffset, 
    getUTCOffset,
    parseCSVFromRequest,
    generateLoanNumber,
    getEmployerContributionRate,
    createWeekendScheduleData,
    updateStepCompletion,
    convertDecimalToHHMM,
    calculateUnexcusedAbsentDays,
    checkPayrunForMonth
}