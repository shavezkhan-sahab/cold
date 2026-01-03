import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('Email credentials not configured. Skipping email send.');
      console.log('Would send email to:', to, 'Subject:', subject);
      return;
    }

    const transporter = createTransporter();
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

export const sendBillNotification = async (customerEmail, customerName, fruitName, amount, billDetails) => {
  const subject = `Monthly Rent Bill - ${fruitName} Storage`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Fruit Chamber Rent Bill</h2>
      <p>Dear ${customerName},</p>
      <p>Your monthly rent bill for <strong>${fruitName}</strong> storage has been generated.</p>
      
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #1f2937;">Bill Details</h3>
        <p><strong>Fruit:</strong> ${fruitName}</p>
        <p><strong>Current Boxes:</strong> ${billDetails.currentBoxes}</p>
        <p><strong>Months Stored:</strong> ${billDetails.monthsStored}</p>
        <p><strong>Rent per Box:</strong> ₹${billDetails.rentPerBox}</p>
        <p style="font-size: 18px; color: #dc2626;"><strong>Total Amount Due:</strong> ₹${amount.toFixed(2)}</p>
      </div>
      
      <p>Please make the payment at your earliest convenience.</p>
      <p>Thank you for using Fruit Chamber App!</p>
    </div>
  `;

  return await sendEmail(customerEmail, subject, html);
};


