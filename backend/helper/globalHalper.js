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

const toHHMM = (minutes) => {
    const h = Math.floor(minutes / 60).toString().padStart(2, "0");
    const m = (minutes % 60).toString().padStart(2, "0");
    return `${h}:${m}`;
};

const convertTimeStringToDays = (timeStr, paidOff) => {
    const minutes = parseTimeToMinutes(timeStr);
    return +(minutes / 240).toFixed(1);
};

const parseTimeToMinutesHelper = (timeStr) => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
  };
  
  const convertTimeStringToDaysWithPaidOff = (timeStr, paidOff) => {
    const totalMinutes = parseTimeToMinutesHelper(timeStr);
    const paidOffMinutes = paidOff * 240;
    const remainingMinutes = totalMinutes - paidOffMinutes;
    const days = remainingMinutes / 240;
    return +days.toFixed(1);
  };
  

module.exports = {
    parseTimeToMinutes,
    formatMinutes,
    toHHMM,
    convertTimeStringToDays,
    convertTimeStringToDaysWithPaidOff
}