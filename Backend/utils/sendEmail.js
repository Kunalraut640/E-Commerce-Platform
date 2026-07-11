import nodeMailer from "nodemailer";
//this code is used to send email using nodemailer package
export const sendEmail = async ({email,subject,message}) => {
   const transporter = nodeMailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_MAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

    const mailOptions = {
        from: process.env.SMTP_MAIL,
        to: email,
        subject,
        html:message,
    };
    await transporter.sendMail(mailOptions);
};
