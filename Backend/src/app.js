const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();

// Middlewares
app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));

// Require all routes
const authRouter = require("./routes/auth.routes");
const interviewRouter = require("./routes/interview.route");

// Using all routes
app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);

module.exports = app;