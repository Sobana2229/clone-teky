require('dotenv').config()

const generateSignatureHcp = (pathUrl) => {
    const crypto = require('crypto');
    const appSecret = process.env.OPEN_API_HCP_SECRET;
    const path = pathUrl;

    // StringToSign
    const stringToSign = [
    'POST',
    'application/json',
    'application/json',
    path
    ].join('\n');

    // HMAC-SHA256 → base64
    const signature = crypto
    .createHmac('sha256', appSecret)
    .update(stringToSign)
    .digest('base64');

    return signature;
}

module.exports = {
    generateSignatureHcp
}