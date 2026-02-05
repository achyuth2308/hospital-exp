const receptionistService = require('./receptionist.service');
const { ApiResponse, asyncHandler } = require('../../utils');

// Patient management
const registerPatient = asyncHandler(async (req, res) => {
    const result = await receptionistService.registerPatient(req.body, req.user.id);
    ApiResponse.created(res, result, 'Patient registered successfully');
});

const searchPatients = asyncHandler(async (req, res) => {
    const { q, limit } = req.query;
    const patients = await receptionistService.searchPatients(q || '', parseInt(limit) || 20);
    ApiResponse.success(res, patients);
});

const getPatient = asyncHandler(async (req, res) => {
    const patient = await receptionistService.getPatient(req.params.id);
    ApiResponse.success(res, patient);
});

// Appointments
const listAppointments = asyncHandler(async (req, res) => {
    const { date, doctorId, status, page, limit } = req.query;
    const appointments = await receptionistService.listAppointments({
        date,
        doctorId,
        status,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
    });
    ApiResponse.success(res, appointments);
});

const getTodayAppointments = asyncHandler(async (req, res) => {
    const appointments = await receptionistService.getTodayAppointments();
    ApiResponse.success(res, appointments);
});

const bookAppointment = asyncHandler(async (req, res) => {
    const result = await receptionistService.bookAppointment(req.body, req.user.id);
    ApiResponse.created(res, result, 'Appointment booked successfully');
});

const checkInPatient = asyncHandler(async (req, res) => {
    const result = await receptionistService.checkInPatient(req.params.id, req.user.id);
    ApiResponse.success(res, result, 'Patient checked in');
});

const cancelAppointment = asyncHandler(async (req, res) => {
    const result = await receptionistService.cancelAppointment(req.params.id, req.user.id);
    ApiResponse.success(res, result, 'Appointment cancelled');
});

// Token queue
const generateToken = asyncHandler(async (req, res) => {
    // Token is generated during check-in, this is for manual token generation if needed
    const result = await receptionistService.checkInPatient(req.body.appointmentId, req.user.id);
    ApiResponse.success(res, result, 'Token generated');
});

const getCurrentQueue = asyncHandler(async (req, res) => {
    const { doctorId } = req.query;
    const queue = await receptionistService.getCurrentQueue(doctorId);
    ApiResponse.success(res, queue);
});

// Billing
const generateInvoice = asyncHandler(async (req, res) => {
    const result = await receptionistService.generateInvoice(req.body, req.user.id);
    ApiResponse.created(res, result, 'Invoice generated');
});

const getInvoice = asyncHandler(async (req, res) => {
    const invoice = await receptionistService.getInvoice(req.params.id);
    ApiResponse.success(res, invoice);
});

const processPayment = asyncHandler(async (req, res) => {
    const result = await receptionistService.processPayment(req.body, req.user.id);
    ApiResponse.success(res, result, 'Payment processed');
});

const getReceiptPdf = asyncHandler(async (req, res) => {
    // PDF generation would be implemented in utils/pdfGenerator.js
    ApiResponse.success(res, { message: 'Receipt PDF generation - implementation pending' });
});

// Doctors
const getAvailableDoctors = asyncHandler(async (req, res) => {
    const { departmentId } = req.query;
    const doctors = await receptionistService.getAvailableDoctors(departmentId);
    ApiResponse.success(res, doctors);
});

const getDoctorSlots = asyncHandler(async (req, res) => {
    const { date } = req.query;
    const slots = await receptionistService.getDoctorSlots(req.params.id, date);
    ApiResponse.success(res, slots);
});

module.exports = {
    registerPatient,
    searchPatients,
    getPatient,
    listAppointments,
    getTodayAppointments,
    bookAppointment,
    checkInPatient,
    cancelAppointment,
    generateToken,
    getCurrentQueue,
    generateInvoice,
    getInvoice,
    processPayment,
    getReceiptPdf,
    getAvailableDoctors,
    getDoctorSlots,
};
