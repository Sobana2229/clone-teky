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
module.exports = {
    parseTimeToMinutes,
    formatMinutes,
    convertTimeStringToDays,
    compareNetTotalDays,
    getIdFromUrl,
    formatToOrgDate,
    formatToISOWithOffset, 
    getUTCOffset
}