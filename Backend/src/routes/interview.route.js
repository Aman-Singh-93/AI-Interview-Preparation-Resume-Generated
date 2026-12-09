
const express = require("express");

const interviewRouter = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");
const interviewController = require("../controllers/interview.controllers");
const upload = require("../middlewares/file.middleware");


/**
 * @route POST /api/interview
 * @desc Generate interview report
 * @access private
 */

interviewRouter.post(
    "/",
    authMiddleware.authUser,
    upload.single("resume"),
    interviewController.generateInterviewReportController
);


/**
 * @route GET /api/interview/report/:interviewId
 * @desc Get interview report by ID
 * @access private
 */

interviewRouter.get(
    "/report/:interviewId",
    authMiddleware.authUser,
    interviewController.getInterviewReportByIdController
);


/**
 * @route GET /api/interview
 * @desc Get all interview reports of logged-in user
 * @access private
 */

interviewRouter.get(
    "/",
    authMiddleware.authUser,
    interviewController.getAllInterviewReportsController
);


/**
 * @route POST /api/interview/resume/pdf/:interviewReportId
 * @desc Generate and download AI resume PDF
 * @access private
 */

interviewRouter.post(
    "/resume/pdf/:interviewReportId",
    authMiddleware.authUser,
    interviewController.generateResumePdfController
);


module.exports = interviewRouter;
