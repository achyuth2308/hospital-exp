const express = require('express');
const router = express.Router();

const doctorController = require('./doctor.controller');
const { authenticate, authorize, ROLES, validate } = require('../../middleware');
const { prescriptionValidation, labOrderValidation } = require('./doctor.validators');

// All doctor routes require doctor role
router.use(authenticate, authorize(ROLES.DOCTOR));

// Appointments
router.get('/appointments/today', doctorController.getTodayAppointments);
router.get('/appointments/upcoming', doctorController.getUpcomingAppointments);
router.patch('/appointments/:id/start', doctorController.startConsultation);
router.patch('/appointments/:id/complete', doctorController.completeConsultation);

// Patient history
router.get('/patients/:id/history', doctorController.getPatientHistory);

// Consultations
router.post('/consultations/create', doctorController.createConsultation);
router.put('/consultations/:id/update', doctorController.updateConsultation);

// Prescriptions
router.post('/prescriptions/create', prescriptionValidation, validate, doctorController.createPrescription);
router.get('/prescriptions/:id', doctorController.getPrescription);
router.get('/prescriptions/:id/pdf', doctorController.getPrescriptionPdf);

// Lab orders
router.post('/lab/order', labOrderValidation, validate, doctorController.orderLabTests);
router.get('/lab/results/:patientId', doctorController.getPatientLabResults);

// Schedule
router.get('/schedule', doctorController.getSchedule);
router.put('/schedule/update', doctorController.updateSchedule);

// Follow-ups
router.post('/followup/schedule', doctorController.scheduleFollowUp);

module.exports = router;
