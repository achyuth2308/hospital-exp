const express = require('express');
const router = express.Router();

const receptionistController = require('./receptionist.controller');
const { authenticate, authorize, ROLES, validate } = require('../../middleware');
const { patientValidation, appointmentValidation, billingValidation } = require('./receptionist.validators');

// All receptionist routes require receptionist role
router.use(authenticate, authorize(ROLES.RECEPTIONIST, ROLES.ADMIN));

// Patient management
router.post('/patients/register', patientValidation, validate, receptionistController.registerPatient);
router.get('/patients/search', receptionistController.searchPatients);
router.get('/patients/:id', receptionistController.getPatient);

// Appointments
router.get('/appointments/list', receptionistController.listAppointments);
router.get('/appointments/today', receptionistController.getTodayAppointments);
router.post('/appointments/book', appointmentValidation, validate, receptionistController.bookAppointment);
router.patch('/appointments/:id/checkin', receptionistController.checkInPatient);
router.patch('/appointments/:id/cancel', receptionistController.cancelAppointment);

// Token queue
router.post('/tokens/generate', receptionistController.generateToken);
router.get('/tokens/current', receptionistController.getCurrentQueue);

// Billing
router.post('/billing/generate', billingValidation, validate, receptionistController.generateInvoice);
router.get('/billing/invoice/:id', receptionistController.getInvoice);
router.post('/billing/payment/process', receptionistController.processPayment);
router.get('/billing/receipt/:id/pdf', receptionistController.getReceiptPdf);

// Doctors list (for appointment booking)
router.get('/doctors/available', receptionistController.getAvailableDoctors);
router.get('/doctors/:id/slots', receptionistController.getDoctorSlots);

module.exports = router;
