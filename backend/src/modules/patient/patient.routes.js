const express = require('express');
const router = express.Router();

const patientController = require('./patient.controller');
const { authenticate, authorize, ROLES, validate } = require('../../middleware');
const { updateProfileValidation } = require('./patient.validators');

// All patient routes require patient role
router.use(authenticate, authorize(ROLES.PATIENT));

// Profile
router.get('/profile', patientController.getProfile);
router.put('/profile/update', updateProfileValidation, validate, patientController.updateProfile);

// Appointments
router.post('/appointments/book', patientController.bookAppointment);
router.get('/appointments/list', patientController.getAppointments);
router.get('/appointments/:id', patientController.getAppointment);
router.patch('/appointments/:id/cancel', patientController.cancelAppointment);

// Medical history
router.get('/history/consultations', patientController.getConsultations);
router.get('/history/prescriptions', patientController.getPrescriptions);
router.get('/history/prescriptions/:id', patientController.getPrescriptionDetail);
router.get('/history/lab-results', patientController.getLabResults);

// Billing
router.get('/bills', patientController.getBills);
router.get('/bills/:id', patientController.getBillDetail);

module.exports = router;
