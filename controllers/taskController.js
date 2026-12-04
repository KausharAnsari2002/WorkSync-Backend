
const Task = require("../models/task");
const Project = require("../models/project");
const User = require("../models/users");


// Automatically Update Project Status and Progress
const syncProjectProgress = async (projectId) => {

    // Get all tasks belonging to this project
    const tasks = await Task.find({
        project: projectId
    }).select("status");

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    let progress = 0;
    let status = "Pending";

    if (totalTasks > 0) {

        // Calculate Project Progress
        progress = Math.round(
            (completedTasks / totalTasks) * 100
        );

        // Calculate Project Status
        if (completedTasks === totalTasks) {

            status = "Completed";

        } else if (
            tasks.every((task) => task.status === "Pending")
        ) {

            status = "Pending";

        } else {

            status = "In Progress";

        }

    }

    // Update Project in MongoDB
    await Project.findByIdAndUpdate(
        projectId,
        {
            status,
            progress
        },
        {
            runValidators: true
        }
    );

};


// Create Task
const createTask = async (req, res) => {
    try {

        const {
            title,
            description,
            projectId,
            assignedTo,
            dueDate
        } = req.body;

        // Check Project
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Check Project Ownership
        if (project.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to use this project"
            });
        }

        // Check Employee
        if (assignedTo) {

            const employee = await User.findOne({
                _id: assignedTo,
                role: "employee"
            });

            if (!employee) {
                return res.status(404).json({
                    message: "Employee not found"
                });
            }

        }

        // Create Task
        const task = await Task.create({
            title,
            description,
            project: projectId,
            assignedTo: assignedTo || null,
            dueDate,
            createdBy: req.user.id
        });

        // Automatically Update Project Progress
        await syncProjectProgress(projectId);

        res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Get All Tasks of a Project
const getAllTasks = async (req, res) => {
    try {

        const tasks = await Task.find({
            createdBy: req.user.id,
            project: req.params.projectId
        })
        .populate("project", "title")
        .populate("assignedTo", "name email");

        res.status(200).json({
            message: "Tasks fetched successfully",
            count: tasks.length,
            tasks
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Get Single Task
const getTaskById = async (req, res) => {
    try {

        const task = await Task.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        })
        .populate("assignedTo", "name email")
        .populate("project", "title");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task fetched successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Assign Task To Employee
const assignTask = async (req, res) => {
    try {

        const { employeeId } = req.body;

        // Check Employee
        const employee = await User.findOne({
            _id: employeeId,
            role: "employee"
        });

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        // Find Project Task
        const task = await Task.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        // Assign Employee
        task.assignedTo = employee._id;

        await task.save();

        res.status(200).json({
            message: "Task assigned successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Update Task
const updateTask = async (req, res) => {
    try {

        // Find Existing Task
        const task = await Task.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const oldProjectId = task.project;

        // Allow Only Supported Fields
        const allowedFields = [
            "title",
            "description",
            "project",
            "assignedTo",
            "dueDate",
            "status"
        ];

        const updates = {};

        allowedFields.forEach((field) => {

            if (
                Object.prototype.hasOwnProperty.call(
                    req.body,
                    field
                )
            ) {
                updates[field] = req.body[field];
            }

        });

        // Validate New Project if Task is Moved
        if (updates.project !== undefined) {

            const newProject = await Project.findOne({
                _id: updates.project,
                createdBy: req.user.id
            });

            if (!newProject) {
                return res.status(403).json({
                    message: "You are not authorized to use this project"
                });
            }

        }

        // Validate Assigned Employee
        if (
            updates.assignedTo !== undefined &&
            updates.assignedTo !== null &&
            updates.assignedTo !== ""
        ) {

            const employee = await User.findOne({
                _id: updates.assignedTo,
                role: "employee"
            });

            if (!employee) {
                return res.status(404).json({
                    message: "Employee not found"
                });
            }

        }

        // Allow Removing Employee Assignment
        if (updates.assignedTo === "") {
            updates.assignedTo = null;
        }

        // Update Task Fields
        task.set(updates);

        await task.save();

        // Update Old Project Progress
        await syncProjectProgress(oldProjectId);

        // Update New Project Progress if Task was Moved
        if (
            task.project.toString() !== oldProjectId.toString()
        ) {

            await syncProjectProgress(task.project);

        }

        res.status(200).json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Update Task Status (Employee)
const updateTaskStatus = async (req, res) => {
    try {

        const { status } = req.body;

        const allowedStatus = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        // Employee can update only assigned tasks
        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                assignedTo: req.user.id
            },
            {
                status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found or not assigned to you"
            });
        }

        // Automatically Update Project
        await syncProjectProgress(task.project);

        res.status(200).json({
            message: "Task status updated successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Delete Task
const deleteTask = async (req, res) => {
    try {

        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        // Automatically Update Project
        await syncProjectProgress(task.project);

        res.status(200).json({
            message: "Task deleted successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Get My Tasks (Employee)
const getMyTasks = async (req, res) => {
    try {

        const tasks = await Task.find({
            assignedTo: req.user.id
        })
        .populate("project", "title")
        .populate("assignedTo", "name email");

        res.status(200).json({
            message: "My tasks fetched successfully",
            count: tasks.length,
            tasks
        });

    } catch (error) {

        res.status(500).json({
            message: "Error fetching my tasks",
            error: error.message
        });

    }
};


// Employee Update Task Status
const employeeUpdateTaskStatus = async (req, res) => {
    try {

        const { status } = req.body;

        const allowedStatus = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        // Employee can update only their assigned task
        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                assignedTo: req.user.id
            },
            {
                status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found or not assigned to you"
            });
        }

        // Automatically Update Project
        await syncProjectProgress(task.project);

        res.status(200).json({
            message: "Task status updated successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Get Single Assigned Task (Employee)
const getMyTaskById = async (req, res) => {
    try {

        const task = await Task.findOne({
            _id: req.params.id,
            assignedTo: req.user.id
        })
        .populate("project", "title description")
        .populate("assignedTo", "name email");

        if (!task) {
            return res.status(404).json({
                message: "Task not found or not assigned to you"
            });
        }

        res.status(200).json({
            message: "My task details fetched successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};

// Admin - Get All Dashboard Task Statistics
const getTaskStatsAdmin = async (req, res) => {
    try {

        const totalTasks = await Task.countDocuments();

        const completedTasks = await Task.countDocuments({
            status: "Completed"
        });

        const pendingTasks = await Task.countDocuments({
            status: "Pending"
        });

        res.status(200).json({
            message: "Task statistics fetched successfully",
            totalTasks,
            completedTasks,
            pendingTasks
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};



// Export Controllers
module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    assignTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    getMyTasks,
    employeeUpdateTaskStatus,
    getMyTaskById,
    getTaskStatsAdmin
};
