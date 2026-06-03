import nodemailer from 'nodemailer';

let transporter = null;

const initializeEmailService = async () => {
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('Email service initialized with ethereal.email');
  } catch (error) {
    console.error('Failed to initialize email service:', error);
  }
};

const NotificationService = {
  generateCalendarInvite(event) {
    const startDate = new Date(event.date);
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours duration

    const formatDate = (date) => {
      return date.toISOString().replace(/-|:|\.\d+/g, '');
    };

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CampusHub//Event Registration//EN',
      'BEGIN:VEVENT',
      `UID:${event.id}@campushub.edu`,
      `DTSTAMP:${formatDate(new Date())}`,
      `DTSTART:${formatDate(startDate)}`,
      `DTEND:${formatDate(endDate)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:Event organized by ${event.society}`,
      `LOCATION:${event.location}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    return icsContent;
  },

  async sendConfirmationEmail(to, event, qrCodeImageUrl) {
    if (!transporter) {
      console.error('Email transporter not initialized');
      return false;
    }

    try {
      const calendarInvite = this.generateCalendarInvite(event);

      const mailOptions = {
        from: '"CampusHub" <noreply@campushub.edu>',
        to: to,
        subject: `Registration Confirmation: ${event.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Registration Confirmed!</h2>
            <p>You have successfully registered for the following event:</p>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0;">${event.title}</h3>
              <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
              <p><strong>Time:</strong> ${new Date(event.date).toLocaleTimeString()}</p>
              <p><strong>Location:</strong> ${event.location}</p>
              <p><strong>Organized by:</strong> ${event.society}</p>
            </div>
            <p><strong>Your QR Code:</strong></p>
            <div style="text-align: center; margin: 20px 0;">
              <img src="${qrCodeImageUrl}" alt="QR Code" style="max-width: 200px; border: 2px solid #333;" />
            </div>
            <p style="color: #666; font-size: 14px;">Show this QR code at check-in.</p>
          </div>
        `,
        attachments: [
          {
            filename: 'event-invite.ics',
            content: calendarInvite,
            contentType: 'text/calendar'
          }
        ]
      };

      const info = await transporter.sendMail(mailOptions);
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('\n═══════════════════════════════════════════════════════════════');
      console.log('📧 EMAIL SENT SUCCESSFULLY');
      console.log('═══════════════════════════════════════════════════════════════');
      console.log(`To: ${to}`);
      console.log(`Subject: ${event.title} - Registration Confirmation`);
      console.log(`Preview URL: ${previewUrl}`);
      console.log('═══════════════════════════════════════════════════════════════\n');
      return true;
    } catch (error) {
      console.error('Failed to send confirmation email:', error);
      return false;
    }
  }
};

export { NotificationService, initializeEmailService };
