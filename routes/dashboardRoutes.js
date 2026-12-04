const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const employeeMiddleware = require("../middleware/employeeMiddleware");

const {
    getDashboardStats,
    getEmployeeDashboard,
    getProjectWiseProgress,
    getEmployeePerformance,
    getRecentActivities,
    getTaskStatusSummary,
    getTaskTrends,
    getProjectAnalytics,
    getOverdueTasks
     
} = require("../controllers/dashboardController");

// Admin Dashboard Statistics
router.get("/stats", protect, adminMiddleware, getDashboardStats);

// Employee Dashboard
router.get("/employee",protect,employeeMiddleware,getEmployeeDashboard);

// Admin - Project Wise Progress
router.get("/project-progress",protect,adminMiddleware,getProjectWiseProgress);


// Admin - Employee Performance
router.get("/employee-performance",protect,adminMiddleware,getEmployeePerformance);

// Admin - Recent Activities
router.get("/recent-activities",protect,adminMiddleware,getRecentActivities);
// task status summary here
router.get("/task-status-summary", getTaskStatusSummary);

//task-trends
router.get("/task-trends", getTaskTrends);

//project-analytics
router.get("/project-analytics", getProjectAnalytics);

//overdue-tasks
router.get("/overdue-tasks", getOverdueTasks);

module.exports = router;