const publicService = require('./public.service');
const { ApiResponse, asyncHandler } = require('../../utils');

const getDepartments = asyncHandler(async (req, res) => {
    const departments = await publicService.getDepartments();
    ApiResponse.success(res, departments);
});

const getDoctors = asyncHandler(async (req, res) => {
    const { departmentId } = req.query;
    const doctors = await publicService.getDoctors(departmentId);
    ApiResponse.success(res, doctors);
});

const getDoctorProfile = asyncHandler(async (req, res) => {
    const doctor = await publicService.getDoctorProfile(req.params.id);
    if (!doctor) {
        return res.status(404).json({ success: false, error: { message: 'Doctor not found' } });
    }
    ApiResponse.success(res, doctor);
});

const getDoctorSlots = asyncHandler(async (req, res) => {
    const { date } = req.query;
    if (!date) {
        return res.status(400).json({ success: false, error: { message: 'Date is required' } });
    }
    const slots = await publicService.getDoctorSlots(req.params.id, date);
    ApiResponse.success(res, slots);
});

const getHospitalInfo = asyncHandler(async (req, res) => {
    const info = await publicService.getHospitalInfo();
    ApiResponse.success(res, info);
});

module.exports = {
    getDepartments,
    getDoctors,
    getDoctorProfile,
    getDoctorSlots,
    getHospitalInfo,
};
