
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    registerUser,
    loginUser,
    getMyProfile,
    updateMyProfile,
    changePassword,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
} = require("../controllers/userController");

// User Registration
router.post("/register", registerUser);

// User Login
router.post("/login", loginUser);

// Protected Profile Route
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        message: "Welcome! You are authenticated.",
        user: req.user
    });
});

// Get My Profile
router.get("/my-profile", protect, getMyProfile);

// Update User Profile
router.put("/update-profile", protect, updateMyProfile);

// Change Password
router.put("/change-password", protect, changePassword);

// Admin - Get All Employees
router.get("/employees", protect, adminMiddleware, getAllEmployees);

// Admin - Get Employee By ID
router.get("/employees/:id",protect,adminMiddleware,getEmployeeById);

// Admin - Update Employee
router.put("/employees/:id",protect,adminMiddleware,updateEmployee);

// Admin - Delete Employee  be carefully here empolyee permamently deleted account
router.delete("/employees/:id",protect,adminMiddleware, deleteEmployee);

module.exports = router;
