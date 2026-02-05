const doctorService = require('./doctor.service');
const { ApiResponse, asyncHandler } = require('../../utils');

// Appointments
const getTodayAppointments = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const appointments = await doctorService.getTodayAppointments(doctorId);
    ApiResponse.success(res, appointments);
});

const getUpcomingAppointments = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const { days } = req.query;
    const appointments = await doctorService.getUpcomingAppointments(doctorId, parseInt(days) || 7);
    ApiResponse.success(res, appointments);
});

const startConsultation = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const result = await doctorService.startConsultation(req.params.id, doctorId);
    ApiResponse.success(res, result, 'Consultation started');
});

const completeConsultation = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const result = await doctorService.completeConsultation(req.params.id, doctorId);
    ApiResponse.success(res, result, 'Consultation completed');
});

// Patient history
const getPatientHistory = asyncHandler(async (req, res) => {
    const history = await doctorService.getPatientHistory(req.params.id);
    ApiResponse.success(res, history);
});

// Consultations
const createConsultation = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const result = await doctorService.createConsultation(req.body, doctorId);
    ApiResponse.created(res, result, 'Consultation created');
});

const updateConsultation = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const result = await doctorService.updateConsultation(req.params.id, req.body, doctorId);
    ApiResponse.success(res, result, 'Consultation updated');
});

// Prescriptions
const createPrescription = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const result = await doctorService.createPrescription(req.body, doctorId);
    ApiResponse.created(res, result, 'Prescription created');
});

const getPrescription = asyncHandler(async (req, res) => {
    const prescription = await doctorService.getPrescription(req.params.id);
    ApiResponse.success(res, prescription);
});

const getPrescriptionPdf = asyncHandler(async (req, res) => {
    // PDF generation would be implemented in utils/pdfGenerator.js
    ApiResponse.success(res, { message: 'PDF generation - implementation pending' });
});

// Lab
const orderLabTests = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const result = await doctorService.orderLabTests(req.body, doctorId);
    ApiResponse.created(res, result, 'Lab tests ordered');
});

const getPatientLabResults = asyncHandler(async (req, res) => {
    const results = await doctorService.getPatientLabResults(req.params.patientId);
    ApiResponse.success(res, results);
});

// Schedule
const getSchedule = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const schedule = await doctorService.getSchedule(doctorId);
    ApiResponse.success(res, schedule);
});

const updateSchedule = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const result = await doctorService.updateSchedule(doctorId, req.body.schedules);
    ApiResponse.success(res, result, 'Schedule updated');
});

// Follow-up
const scheduleFollowUp = asyncHandler(async (req, res) => {
    const doctorId = await doctorService.getDoctorId(req.user.id);
    const result = await doctorService.scheduleFollowUp(req.body, doctorId);
    ApiResponse.created(res, result, 'Follow-up scheduled');
});

module.exports = {
    getTodayAppointments,
    getUpcomingAppointments,
    startConsultation,
    completeConsultation,
    getPatientHistory,
    createConsultation,
    updateConsultation,
    createPrescription,
    getPrescription,
    getPrescriptionPdf,
    orderLabTests,
    getPatientLabResults,
    getSchedule,
    updateSchedule,
    scheduleFollowUp,
};
