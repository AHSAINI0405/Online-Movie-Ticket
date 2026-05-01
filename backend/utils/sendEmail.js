const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Using ethereal email for testing/demo purposes
  // In production, this would use a real SMTP server (SendGrid, Mailgun)

  let transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    auth: {
      user: process.env.SMTP_MAIL, // Mock Ethereal Username
      pass: process.env.SMTP_PASS, // Mock Ethereal Password
    },
  });

  const message = {
    from: 'CineTick Bookings <noreply@cinetick.com>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
         <h2 style="color: #ef4444; border-bottom: 2px solid #ef4444; padding-bottom: 10px;">CineTick Official</h2>
         <p style="font-size: 16px; color: #374151;">${options.message}</p>
         ${options.bookingId ? `
         <div style="margin-top: 20px; padding: 15px; background: #f3f4f6; border-radius: 8px;">
           <strong>Booking ID:</strong> ${options.bookingId} <br/>
           <strong>Enjoy the show! 🍿🎥</strong>
         </div>
         ` : ''}
         <p style="font-size: 12px; color: #9ca3af; margin-top: 30px;">Do not reply to this email.</p>
      </div>
    `
  };

  try {
    // Wait for transport or log (We'll mock log it so app doesn't crash from fake creds)
    console.log('Sending email to:', options.email);
    await transporter.sendMail(message); 
    console.log('Email dispatched successfully!');
  } catch (err) {
    console.error('Email failed:', err);
  }
};

module.exports = sendEmail;
