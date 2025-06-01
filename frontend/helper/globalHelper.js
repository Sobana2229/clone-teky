export const truncateText = (text, maxLength = 45) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
}

export const formatNicknameFromEmail = (email) => {
    if (!email) return "";
    return email.split("@")[0];
};

export const formatFullDateAndHours = (date) => {
    const d = new Date(date);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export const formatZohoDateFull = (dateStr) => {
    const monthMap = {
      Jan: "01",
      Feb: "02",
      Mar: "03",
      Apr: "04",
      May: "05",
      Jun: "06",
      Jul: "07",
      Aug: "08",
      Sep: "09",
      Oct: "10",
      Nov: "11",
      Dec: "12",
    };
  
    const [day, monStr, year] = dateStr.split("-");
    const month = monthMap[monStr] || "00";
  
    return `${day}/${month}/${year}`;
}
  