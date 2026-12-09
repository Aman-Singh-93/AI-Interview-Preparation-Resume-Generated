
import { useContext, useState } from "react";

import {
    getAllInterviewReports,
    generateInterviewReport,
    getInterviewReportById,
    generateResumePdf
} from "../services/interview.api.js";

import { InterviewContext } from "../interview.context.jsx";


export const useInterview = () => {

    const context = useContext(InterviewContext);

    if (!context) {
        throw new Error(
            "useInterview must be used within an InterviewProvider"
        );
    }

    const {
        loading,
        setLoading,
        report,
        setReport,
        reports,
        setReports
    } = context;


    // Resume Download Loading State

    const [downloading, setDownloading] = useState(false);


    // ============================================
    // GENERATE INTERVIEW REPORT
    // ============================================

    const generateReport = async ({
        jobDescription,
        selfDescription,
        resumeFile
    }) => {

        setLoading(true);

        try {

            const response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile
            });

            const newReport = response.interviewReport;

            if (!newReport?._id) {
                throw new Error("Invalid interview report received");
            }

            setReport(newReport);

            setReports(prev => [
                newReport,
                ...prev
            ]);

            return newReport;

        } catch (error) {

            console.error("Generate Report Error:", error);

            throw error;

        } finally {

            setLoading(false);

        }

    };


    // ============================================
    // GET REPORT BY ID
    // ============================================

    const getReportsById = async (interviewId) => {

        setLoading(true);

        try {

            const response =
                await getInterviewReportById(interviewId);

            const currentReport = response.interviewReport;

            if (!currentReport?._id) {
                throw new Error("Interview report not found");
            }

            setReport(currentReport);

            return currentReport;

        } catch (error) {

            console.error("Get Report By ID Error:", error);

            throw error;

        } finally {

            setLoading(false);

        }

    };


    // ============================================
    // GET ALL INTERVIEW REPORTS
    // ============================================

    const getReports = async () => {

        setLoading(true);

        try {

            const response = await getAllInterviewReports();

            const allReports = response.interviewReports || [];

            setReports(allReports);

            return allReports;

        } catch (error) {

            console.error("Get All Reports Error:", error);

            throw error;

        } finally {

            setLoading(false);

        }

    };


    // ============================================
    // GENERATE AND DOWNLOAD RESUME PDF
    // ============================================

    const handleDownloadResume = async (interviewReportId) => {

        if (!interviewReportId) {

            throw new Error("Interview report ID is required");

        }

        setDownloading(true);

        try {

            console.log("Generating resume PDF...");


            // Call Resume PDF API

            const pdfBlob = await generateResumePdf({

                interviewReportId

            });


            // Validate PDF Response

            if (!(pdfBlob instanceof Blob) || pdfBlob.size === 0) {

                throw new Error("Invalid PDF received from server");

            }

            if (pdfBlob.type !== "application/pdf") {

                throw new Error("Server did not return a PDF");

            }


            // Create Temporary PDF URL

            const url = window.URL.createObjectURL(pdfBlob);


            // Create Download Link

            const link = document.createElement("a");

            link.href = url;

            link.download = `resume_${interviewReportId}.pdf`;


            // Add Link To Document

            document.body.appendChild(link);


            // Trigger PDF Download

            try {

                link.click();

            } finally {

                link.remove();

                // Release Temporary URL

                setTimeout(() => {

                    window.URL.revokeObjectURL(url);

                }, 1000);

            }


            console.log("Resume PDF download initiated");


        } catch (error) {

            console.error("Resume Download Error:", error);

            // Read JSON error returned as a Blob

            if (error.response?.data instanceof Blob) {

                const errorText = await error.response.data.text();

                let errorMessage;

                try {

                    errorMessage = JSON.parse(errorText).message;

                } catch {

                    errorMessage = "Failed to generate resume PDF";

                }

                throw new Error(
                    errorMessage || "Failed to download resume"
                );

            }

            throw error;


        } finally {

            setDownloading(false);

        }

    };


    // ============================================
    // RETURN ALL HOOK FUNCTIONS
    // ============================================

    return {

        loading,

        downloading,

        report,

        reports,

        generateReport,

        getReportsById,

        getReports,

        handleDownloadResume

    };

};
