
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    createProject,
    getProjects,
    updateProject,
    deleteProject,
    getProjectById,
    assignEmployee,
    getAllProjectsAdmin,
    getProjectByIdAdmin,
    updateProjectAdmin,
    deleteProjectAdmin
} = require("../controllers/projectController");

// All routes require login
router.use(protect);

// Admin - Get All Projects
router.get("/admin/all", adminMiddleware, getAllProjectsAdmin);

// Admin - Get Project By ID
router.get("/admin/:id", adminMiddleware, getProjectByIdAdmin);

// Admin - Update Any Project
router.put("/admin/:id", adminMiddleware, updateProjectAdmin);

// Admin - Delete Any Project
router.delete("/admin/:id", adminMiddleware, deleteProjectAdmin);

// Admin - Assign Employee
router.put("/:id/assign", adminMiddleware, assignEmployee);

// Admin - Create Project
router.post("/", adminMiddleware, createProject);

// Admin and Employee - Get Projects
router.get("/", getProjects);

// Admin and Employee - Get Single Project
router.get("/:id", getProjectById);

// Admin - Update Project
router.put("/:id", adminMiddleware, updateProject);

// Admin - Delete Project
router.delete("/:id", adminMiddleware, deleteProject);

module.exports = router;
