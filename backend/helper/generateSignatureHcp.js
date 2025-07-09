require('dotenv').config()
const crypto = require('crypto');

const generateSignatureHcp = (pathUrl, appKey, timestamp) => {
  const stringToSign = [
    'POST',
    'application/json',
    'application/json',
    `X-Ca-Key:${appKey}`,
    `X-Ca-Timestamp:${timestamp}`,
    pathUrl
  ].join('\n');

  const signature = crypto
    .createHmac('sha256', process.env.OPEN_API_HCP_SECRET)
    .update(stringToSign)
    .digest('base64');

  return signature;
};

module.exports = {
    generateSignatureHcp
}