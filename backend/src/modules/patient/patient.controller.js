const patientService = require('./patient.service');
const { ApiResponse, asyncHandler } = require('../../utils');

const getProfile = asyncHandler(async (req, res) => {
    const profile = await patientService.getProfile(req.user.id);
    ApiResponse.success(res, profile);
});

const updateProfile = asyncHandler(async (req, res) => {
    const result = await patientService.updateProfile(req.user.id, req.body);
    ApiResponse.success(res, result, 'Profile updated');
});

const bookAppointment = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const result = await patientService.bookAppointment(req.body, patientId);
    ApiResponse.created(res, result, 'Appointment booked');
});

const getAppointments = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const { status } = req.query;
    const appointments = await patientService.getAppointments(patientId, status);
    ApiResponse.success(res, appointments);
});

const getAppointment = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const appointment = await patientService.getAppointment(req.params.id, patientId);
    ApiResponse.success(res, appointment);
});

const cancelAppointment = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const result = await patientService.cancelAppointment(req.params.id, patientId);
    ApiResponse.success(res, result, 'Appointment cancelled');
});

const getConsultations = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const consultations = await patientService.getConsultations(patientId);
    ApiResponse.success(res, consultations);
});

const getPrescriptions = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const prescriptions = await patientService.getPrescriptions(patientId);
    ApiResponse.success(res, prescriptions);
});

const getPrescriptionDetail = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const prescription = await patientService.getPrescriptionDetail(req.params.id, patientId);
    ApiResponse.success(res, prescription);
});

const getLabResults = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const results = await patientService.getLabResults(patientId);
    ApiResponse.success(res, results);
});

const getBills = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const bills = await patientService.getBills(patientId);
    ApiResponse.success(res, bills);
});

const getBillDetail = asyncHandler(async (req, res) => {
    const patientId = await patientService.getPatientId(req.user.id);
    const bill = await patientService.getBillDetail(req.params.id, patientId);
    ApiResponse.success(res, bill);
});

module.exports = {
    getProfile,
    updateProfile,
    bookAppointment,
    getAppointments,
    getAppointment,
    cancelAppointment,
    getConsultations,
    getPrescriptions,
    getPrescriptionDetail,
    getLabResults,
    getBills,
    getBillDetail,
};
