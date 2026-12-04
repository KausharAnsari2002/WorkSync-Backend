
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const employeeMiddleware = require("../middleware/employeeMiddleware");

const {
    createTask,
    getAllTasks,
    getTaskById,
    assignTask,
    updateTask,
    updateTaskStatus,
    employeeUpdateTaskStatus,
    deleteTask,
     getMyTasks,
     getMyTaskById,
    getTaskStatsAdmin
} = require("../controllers/taskController");

// Create Task
router.post("/", protect,adminMiddleware, createTask);

// Get All Tasks
router.get("/project/:projectId", protect,adminMiddleware, getAllTasks);

// Get My Assigned Tasks (Employee)
router.get("/my-tasks", protect, employeeMiddleware, getMyTasks);

// Get Single Task
router.get("/:id", protect, getTaskById);

// Assign Task
router.put("/:id/assign", protect,adminMiddleware, assignTask);
 
// update task
router.put("/:id", protect,adminMiddleware, updateTask);

// update taskstatus
router.patch("/:id/status", protect,employeeMiddleware, updateTaskStatus);

// Employee Update Task Status
router.put("/my-tasks/:id/status",protect,employeeMiddleware,employeeUpdateTaskStatus);

// delete task
router.delete("/:id", protect,adminMiddleware, deleteTask);

// Get Single Assigned Task (Employee)
router.get("/my-tasks/:id",protect,employeeMiddleware,getMyTaskById);

// Admin - Get Dashboard Task Statistics
router.get("/admin/stats", protect, adminMiddleware, getTaskStatsAdmin);



module.exports = router;
