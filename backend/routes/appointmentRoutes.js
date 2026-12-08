const express = require('express');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function findAppointmentByIdOrNo(idParam) {
  if (mongoose.isValidObjectId(idParam)) {
    return Appointment.findById(idParam);
  }
  return Appointment.findOne({ appointmentNo: idParam });
}

// POST /api/v1/appointments (Patient)
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot } = req.body;
      const visitType = req.body.visitType || 'in-person';

      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor does not exist or is currently unavailable.',
        });
      }

      const parsedDate = new Date(date);
      const normalizedDate = new Date(
        Date.UTC(
          parsedDate.getUTCFullYear(),
          parsedDate.getUTCMonth(),
          parsedDate.getUTCDate()
        )
      );

      // Slot clash check (cancelled slots can be booked again)
      const existing = await Appointment.findOne({
        doctorId,
        date: normalizedDate,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'This doctor already has a booking for the selected date and time slot.',
        });
      }

      // Compute fee on server, ignoring any client-sent fee
      const fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId,
        date: normalizedDate,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      await appointment.populate('doctorId', 'name specialization');

      // Emit non-blocking background reminder event
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
      });

      return res.status(201).json({
        success: true,
        appointment,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/appointments/my (Patient)
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel (Owner only)
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await findAppointmentByIdOrNo(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel appointment in '${appointment.status}' status. Only 'booked' appointments can be cancelled.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/status (Doctor only, forward-only)
router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointment = await findAppointmentByIdOrNo(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const expectedNext = NEXT_STATUS[appointment.status];
    if (!expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance appointment from '${appointment.status}' status.`,
      });
    }

    if (req.body.status && req.body.status !== expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition. Next allowed status is '${expectedNext}'.`,
      });
    }

    appointment.status = expectedNext;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
