require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
const Appointment = require('./models/Appointment');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // 1. Seed doctors (at least 3, one with isAvailable: false)
    await Doctor.deleteMany({});
    const doctors = await Doctor.insertMany([
      {
        name: 'Dr. Ananya Sharma',
        specialization: 'Cardiology',
        consultationFee: 800,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Mehta',
        specialization: 'General Medicine',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Priya Nair',
        specialization: 'Dermatology',
        consultationFee: 600,
        isAvailable: true,
      },
      {
        name: 'Dr. Vikram Joshi',
        specialization: 'Orthopedics',
        consultationFee: 900,
        isAvailable: false,
      },
    ]);
    console.log(`Seeded ${doctors.length} doctors.`);

    // 2. Seed default doctor user account
    const doctorEmail = 'doctor@medislot.com';
    let doctorUser = await User.findOne({ email: doctorEmail });
    if (!doctorUser) {
      const hashedPassword = await bcrypt.hash('doctor123', 10);
      doctorUser = await User.create({
        name: 'Dr. Ananya Sharma',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor user: doctor@medislot.com / doctor123');
    }

    // 3. Seed default patient user account
    const patientEmail = 'patient@medislot.com';
    let patientUser = await User.findOne({ email: patientEmail });
    if (!patientUser) {
      const hashedPassword = await bcrypt.hash('patient123', 10);
      patientUser = await User.create({
        name: 'Aarav Patel',
        email: patientEmail,
        password: hashedPassword,
        phone: '9876501234',
        role: 'patient',
      });
      console.log('Seeded patient user: patient@medislot.com / patient123');
    }

    // 4. Seed sample appointments for the default patient
    await Appointment.deleteMany({ patientId: patientUser._id });
    const now = new Date();
    const todayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const tomorrowUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
    const nextWeekUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 3));

    const sampleAppointments = await Appointment.insertMany([
      {
        appointmentNo: 'MS1733640001101',
        patientId: patientUser._id,
        doctorId: doctors[0]._id, // Dr. Ananya Sharma (₹800)
        date: nextWeekUTC,
        timeSlot: '10:00',
        visitType: 'video',
        fee: Math.round(doctors[0].consultationFee * 0.8), // ₹640
        status: 'booked',
      },
      {
        appointmentNo: 'MS1733640001102',
        patientId: patientUser._id,
        doctorId: doctors[1]._id, // Dr. Rohan Mehta (₹500)
        date: tomorrowUTC,
        timeSlot: '11:30',
        visitType: 'in-person',
        fee: doctors[1].consultationFee, // ₹500
        status: 'checked-in',
      },
      {
        appointmentNo: 'MS1733640001103',
        patientId: patientUser._id,
        doctorId: doctors[2]._id, // Dr. Priya Nair (₹600)
        date: todayUTC,
        timeSlot: '09:30',
        visitType: 'video',
        fee: Math.round(doctors[2].consultationFee * 0.8), // ₹480
        status: 'in-consultation',
      },
      {
        appointmentNo: 'MS1733640001104',
        patientId: patientUser._id,
        doctorId: doctors[1]._id, // Dr. Rohan Mehta (₹500)
        date: todayUTC,
        timeSlot: '09:00',
        visitType: 'in-person',
        fee: doctors[1].consultationFee, // ₹500
        status: 'completed',
      },
    ]);
    console.log(`Seeded ${sampleAppointments.length} sample appointments for patient@medislot.com.`);

    await mongoose.disconnect();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
