
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const userRoutes = require("./routes/usersRoutes");
// const projectRoutes = require("./routes/projectRoutes");
const projectRoutes  = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const fileRoutes = require("./routes/fileRoutes");
const cors = require("cors");
const app = express();

dotenv.config();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
connectDB();

// User routes
app.use(cors({origin: "https://work-sync-frontend-nine.vercel.app",credentials: true}));
app.use("/api/projects", projectRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/files", fileRoutes);









// Home route
app.get("/", (req, res) => {
    res.send("Project Management System API is Running!");
});

const PORT = process.env.PORT || 8080;


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// this is the lates jwt token// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMDgzYmM3MmM3ZWU3ZTViNTMxMmUzZSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5NTg0NzcxMSwiZXhwIjoxNzk1OTM0MTExfQ.osOvznFjF7JBcXpY5lD1z6Dc0WeGcF2PiON_vVCWVFI



 
