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

module.exports = {
    parseTimeToMinutes,
    formatMinutes,
    toHHMM
}