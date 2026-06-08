const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  secure: false,
  auth: {
    user: 'ojbg4imkuazkhozu@ethereal.email',
    pass: 'VnqBaFQSV2x22J4dm9',
  },
});

module.exports = transporter;