
const User = require("../models/users");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register User
const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
};


// Login User
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRE || "1d"
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};

// Get My Profile
const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

 // to update user profile
const updateMyProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const { name, email } = req.body;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (name) user.name = name;
        if (email) user.email = email;

        await user.save();

        res.status(200).json({
            message: "Profile updated successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// to  Change Password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Current password and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: "New password must be at least 6 characters"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;

        await user.save();

        res.status(200).json({
            message: "Password changed successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get All Employees (Admin)
const getAllEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee"
        }).select("-password");

        res.status(200).json({
            message: "Employees fetched successfully",
            count: employees.length,
            employees
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


 // Get Employee By ID (Admin)
const getEmployeeById = async (req, res) => {
    try {
        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee"
        }).select("-password");

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee fetched successfully",
            employee
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid employee ID"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};


// Update Employee (Admin)
const updateEmployee = async (req, res) => {
    try {
        const { name, email } = req.body;

        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee"
        });

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        if (email) {
            const existingUser = await User.findOne({
                email: email.toLowerCase().trim(),
                _id: { $ne: employee._id }
            });

            if (existingUser) {
                return res.status(400).json({
                    message: "Email already exists"
                });
            }
        }

        if (name) employee.name = name;
        if (email) employee.email = email.toLowerCase().trim();

        await employee.save();

        res.status(200).json({
            message: "Employee updated successfully",
            employee: {
                _id: employee._id,
                name: employee.name,
                email: employee.email,
                role: employee.role
            }
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid employee ID"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};


 // Delete Employee (Admin)
const deleteEmployee = async (req, res) => {
    try {
        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee"
        });

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        await User.findByIdAndDelete(employee._id);

        res.status(200).json({
            message: "Employee deleted successfully"
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid employee ID"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};





module.exports = {
    registerUser,
    loginUser,
    getMyProfile,
    updateMyProfile,
    changePassword,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
};
