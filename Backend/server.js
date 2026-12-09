require("dotenv").config();

const app = require("./src/app");

const generateInterviewReport = require("./src/service/ai.service");

const connectToDB = require("./src/config/database");

const {
  resume,
  selfDescription,
  jobDescription
} = require("./src/service/temp");

connectToDB();

generateInterviewReport({
  resume,
  selfDescription,
  jobDescription
})
  .then((report) => {
    console.log("========== INTERVIEW REPORT ==========");
    console.dir(report, { depth: null });
  })
  .catch((error) => {
    console.error("REPORT GENERATION ERROR:");
    console.error(error);
  });

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});