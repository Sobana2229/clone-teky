export const truncateText = (text, maxLength = 45) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
}

export const formatNicknameFromEmail = (email) => {
    if (!email) return "";
    return email.split("@")[0];
};  