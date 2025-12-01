if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['../.env']})
}
const crypto = require('crypto');

const algorithm = process.env.CRYPTO_ALGORITHM
const password = process.env.CRYPTO_PASSWORD
const key = crypto.scryptSync(password, 'salt', 32); 

const encrypt = (text) => {
  // Generate new IV for each encryption
  const iv = crypto.randomBytes(Number(process.env.CRYPTO_IV));
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
};

const decrypt = (encryptedText) => {
  const parts = encryptedText.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];

  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};

const generate8Chars = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase()
}

module.exports = {
  encode: function (password) {
    return encrypt(password)
  },
  compare: function (password, hash) {
    try {
      const decrypted = decrypt(hash)
      return password === decrypted
    } catch (error) {
      return false
    }
  },
  decode: function (hash) {
    return decrypt(hash)
  },
  generate8Chars
}