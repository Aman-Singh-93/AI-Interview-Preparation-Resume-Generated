
import axios from "axios";


// Initialize Axios

const API = axios.create({

    baseURL: "http://localhost:3000/api",

    withCredentials: true

});


// ============================================
// GENERATE INTERVIEW REPORT
// ============================================

export const generateInterviewReport = async ({

    jobDescription,

    selfDescription,

    resumeFile

}) => {

    const formData = new FormData();

    formData.append("jobDescription", jobDescription);

    formData.append(
        "selfDescription",
        selfDescription || ""
    );

    if (resumeFile) {

        formData.append("resume", resumeFile);

    }

    const response = await API.post(
        "/interview",
        formData
    );

    return response.data;

};


// ============================================
// GET ALL INTERVIEW REPORTS
// ============================================

export const getAllInterviewReports = async () => {

    const response = await API.get("/interview");

    return response.data;

};


// ============================================
// GET INTERVIEW REPORT BY ID
// ============================================

export const getInterviewReportById = async (
    interviewId
) => {

    const response = await API.get(

        `/interview/report/${interviewId}`

    );

    return response.data;

};


// ============================================
// GENERATE RESUME PDF
// ============================================

export const generateResumePdf = async ({

    interviewReportId

}) => {

    if (!interviewReportId) {

        throw new Error("Interview report ID is required");

    }

    const response = await API.post(

        `/interview/resume/pdf/${interviewReportId}`,

        null,

        {

            responseType: "blob"

        }

    );

    console.log("Resume PDF received successfully");

    console.log("PDF Size:", response.data.size);

    return response.data;

};
