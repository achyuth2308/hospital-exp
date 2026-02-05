const labService = require('./lab.service');
const { ApiResponse, asyncHandler } = require('../../utils');

const getPendingTests = asyncHandler(async (req, res) => {
    const tests = await labService.getPendingTests();
    ApiResponse.success(res, tests);
});

const getAssignedTests = asyncHandler(async (req, res) => {
    const tests = await labService.getAssignedTests(req.user.id);
    ApiResponse.success(res, tests);
});

const assignTest = asyncHandler(async (req, res) => {
    const result = await labService.assignTest(req.params.id, req.user.id);
    ApiResponse.success(res, result, 'Test assigned');
});

const startProcessing = asyncHandler(async (req, res) => {
    const result = await labService.startProcessing(req.params.id, req.user.id);
    ApiResponse.success(res, result, 'Processing started');
});

const uploadResult = asyncHandler(async (req, res) => {
    const { testItemId, resultValue, resultNotes } = req.body;
    const filePath = req.file ? req.file.path : null;

    const result = await labService.uploadResult(
        { testItemId, resultValue, resultNotes, filePath },
        req.user.id
    );
    ApiResponse.success(res, result, 'Result uploaded');
});

const markComplete = asyncHandler(async (req, res) => {
    const result = await labService.markComplete(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, result, 'Test marked complete');
});

const getTestCatalog = asyncHandler(async (req, res) => {
    const catalog = await labService.getTestCatalog();
    ApiResponse.success(res, catalog);
});

const getLabStats = asyncHandler(async (req, res) => {
    const stats = await labService.getLabStats(req.user.id);
    ApiResponse.success(res, stats);
});

module.exports = {
    getPendingTests,
    getAssignedTests,
    assignTest,
    startProcessing,
    uploadResult,
    markComplete,
    getTestCatalog,
    getLabStats,
};
