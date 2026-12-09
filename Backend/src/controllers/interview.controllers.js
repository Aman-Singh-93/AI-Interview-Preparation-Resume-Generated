
const { PDFParse } = require("pdf-parse");
const mongoose = require("mongoose");

const generateInterviewReport = require("../service/ai.service");

const { generateResumePdf } = require("../service/ai.service");

const interviewReportModel = require("../models/interviewReport.model");


// =============================================
// GENERATE INTERVIEW REPORT CONTROLLER
// =============================================

async function generateInterviewReportController(req, res) {

    try {

        const {
            selfDescription = "",
            jobDescription = ""
        } = req.body;


        // Validate Job Description

        if (!jobDescription.trim()) {

            return res.status(400).json({
                message: "Job description is required"
            });

        }


        // Validate Resume or Self Description

        if (!req.file && !selfDescription.trim()) {

            return res.status(400).json({
                message: "Resume or self-description is required"
            });

        }


        // Extract Text From Resume PDF

        let resumeContent = "";

        if (req.file) {

            const parser = new PDFParse({
                data: req.file.buffer
            });

            try {

                const result = await parser.getText();

                resumeContent = result.text;

            } finally {

                await parser.destroy();

            }

        }


        console.log(
            "Resume text length:",
            resumeContent.length
        );

        console.log("Generating interview report...");


        // Generate Interview Report Using Groq AI

        const interviewReportByAi =
            await generateInterviewReport({

                resume: resumeContent,
                selfDescription,
                jobDescription

            });


        // Save Report In MongoDB

        const interviewReport =
            await interviewReportModel.create({

                user: req.user.id,

                resume: resumeContent,

                selfDescription,

                jobDescription,

                ...interviewReportByAi

            });


        console.log(
            "Interview report saved successfully:",
            interviewReport._id
        );


        // Send Response

        return res.status(201).json({

            message: "Interview report generated successfully",

            interviewReport

        });


    } catch (error) {

        console.error(
            "REPORT GENERATION ERROR:",
            error
        );

        return res.status(500).json({

            message: "Failed to generate interview report"

        });

    }

}


// =============================================
// GET INTERVIEW REPORT BY ID
// =============================================

async function getInterviewReportByIdController(req, res) {

    try {

        const { interviewId } = req.params;


        if (!mongoose.isValidObjectId(interviewId)) {

            return res.status(400).json({
                message: "Invalid interview report ID"
            });

        }


        const interviewReport =
            await interviewReportModel.findOne({

                _id: interviewId,

                user: req.user.id

            });


        if (!interviewReport) {

            return res.status(404).json({

                message: "Interview report not found"

            });

        }


        return res.status(200).json({

            message: "Interview report fetched successfully",

            interviewReport

        });


    } catch (error) {

        console.error(
            "GET INTERVIEW REPORT ERROR:",
            error
        );

        return res.status(500).json({

            message: "Failed to fetch interview report"

        });

    }

}


// =============================================
// GET ALL INTERVIEW REPORTS
// =============================================

async function getAllInterviewReportsController(req, res) {

    try {

        const interviewReports =
            await interviewReportModel

                .find({

                    user: req.user.id

                })

                .sort({

                    createdAt: -1

                })

                .select(

                    "-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan"

                );


        return res.status(200).json({

            message: "Interview reports fetched successfully",

            interviewReports

        });


    } catch (error) {

        console.error(
            "GET ALL REPORTS ERROR:",
            error
        );

        return res.status(500).json({

            message: "Failed to fetch interview reports"

        });

    }

}


// =============================================
// GENERATE RESUME PDF CONTROLLER
// =============================================

async function generateResumePdfController(req, res) {

    try {

        const { interviewReportId } = req.params;


        console.log(
            "Resume PDF requested for:",
            interviewReportId
        );


        // Validate Interview Report ID

        if (
            !interviewReportId ||
            !mongoose.isValidObjectId(interviewReportId)
        ) {

            return res.status(400).json({

                message: "Invalid interview report ID"

            });

        }


        // Find Interview Report Of Logged-In User

        const interviewReport =
            await interviewReportModel.findOne({

                _id: interviewReportId,

                user: req.user.id

            });


        // Check Report Exists

        if (!interviewReport) {

            return res.status(404).json({

                message: "Interview report not found"

            });

        }


        console.log("Interview report found successfully");


        // Extract Candidate Details

        const {

            resume = "",

            jobDescription = "",

            selfDescription = ""

        } = interviewReport;


        // Generate Resume PDF Using AI

        const pdfBuffer = await generateResumePdf({

            resume,

            jobDescription,

            selfDescription

        });


        // Validate PDF Buffer

        if (
            !Buffer.isBuffer(pdfBuffer) ||
            pdfBuffer.length === 0
        ) {

            throw new Error("Invalid PDF buffer generated");

        }


        console.log(
            "PDF Buffer Size:",
            pdfBuffer.length
        );

        console.log(
            "Is Buffer:",
            Buffer.isBuffer(pdfBuffer)
        );


        // Set PDF Download Headers

        res.set({

            "Content-Type": "application/pdf",

            "Content-Disposition":
                `attachment; filename="resume_${interviewReportId}.pdf"`,

            "Content-Length": pdfBuffer.length,

            "Cache-Control": "no-store"

        });


        console.log("Sending resume PDF to frontend...");


        // Send PDF To Frontend

        return res.status(200).send(pdfBuffer);


    } catch (error) {

        console.error(

            "========== RESUME PDF CONTROLLER ERROR ==========",

            error

        );


        return res.status(500).json({

            message: "Failed to generate resume PDF"

        });

    }

}


// =============================================
// EXPORT ALL CONTROLLERS
// =============================================

module.exports = {

    generateInterviewReportController,

    getInterviewReportByIdController,

    getAllInterviewReportsController,

    generateResumePdfController

};
