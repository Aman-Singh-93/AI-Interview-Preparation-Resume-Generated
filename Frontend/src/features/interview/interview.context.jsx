import { createContext, useState } from "react";
import { generateInterviewReport } from "./services/interview.api.js";

export const InterviewContext = createContext(null);

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState(null);
    const [reports, setReports] = useState([]);

    const generateReport = async (formData) => {
        try {
            setLoading(true);

            const data = await generateInterviewReport(formData);

            const newReport = data.interviewReport || data.report || data;

            setReport(newReport);

            if (newReport?._id) {
                setReports((prev) => [newReport, ...prev]);
            }

            return newReport;
        } catch (error) {
            console.error(
                "Interview report error:",
                error.response?.data || error.message
            );

            throw error;
        } finally {
            setLoading(false);
        }
    };

    return (
        <InterviewContext.Provider
            value={{
                loading,
                setLoading,
                report,
                setReport,
                reports,
                setReports,
                generateReport,
            }}
        >
            {children}
        </InterviewContext.Provider>
    );
};