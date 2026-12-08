const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    const startTs = new Date().toISOString();
    console.log(
      `[REMINDER] start | ${startTs} | Appt: ${appointmentNo} | Doctor: ${doctorName} | Date: ${new Date(date).toISOString().slice(0, 10)} ${timeSlot}`
    );

    // Simulate SMS reminder delivery taking 2 seconds
    await delay(2000);

    const doneTs = new Date().toISOString();
    console.log(
      `[REMINDER] done  | ${doneTs} | SMS reminder sent for ${appointmentNo}`
    );
  } catch (err) {
    console.error(`[REMINDER] error | Failed to send reminder for ${appointmentNo}:`, err.message);
  }
});
