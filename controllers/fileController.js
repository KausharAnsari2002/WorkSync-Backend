
const File = require("../models/file");
const Project = require("../models/project");
const Task = require("../models/task");
const path = require("path");
const fs = require("fs");


// Upload File

// Upload File
const uploadFile = async (req, res) => {
    try {

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a file"
            });
        }

        const { project, task } = req.body;

        // Check Project ID
        if (project) {
            const projectExists = await Project.findById(project);

            if (!projectExists) {
                fs.unlinkSync(req.file.path);

                return res.status(400).json({
                    message: "Invalid project ID"
                });
            }
        }

        // Check Task ID
        if (task) {
            const taskExists = await Task.findById(task);

            if (!taskExists) {
                fs.unlinkSync(req.file.path);

                return res.status(400).json({
                    message: "Invalid task ID"
                });
            }
        }

        // Create File Record
        const file = await File.create({
            fileName: req.file.filename,
            originalName: req.file.originalname,
            filePath: req.file.path,
            fileType: req.file.mimetype,
            fileSize: req.file.size,
            uploadedBy: req.user.id,
            project: project || null,
            task: task || null
        });

        return res.status(201).json({
            message: "File uploaded successfully",
            file
        });

    } catch (error) {

        // Remove uploaded file if database operation fails
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid ID format"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "File validation failed",
                error: error.message
            });
        }

        return res.status(500).json({
            message: "Error uploading file",
            error: error.message
        });
    }
};




// Get My Files
const getMyFiles = async (req, res) => {
    try {

        const files = await File.find({
            uploadedBy: req.user.id
        })
        .populate("project", "title")
        .populate("task", "title")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Files fetched successfully",
            count: files.length,
            files
        });

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid user ID format"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "File validation failed",
                error: error.message
            });
        }

        return res.status(500).json({
            message: "Error fetching files",
            error: error.message
        });
    }
};




 // Download File
const downloadFile = async (req, res, next) => {
    try {

        const file = await File.findOne({
            _id: req.params.id,
            uploadedBy: req.user.id
        });

        if (!file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        if (!fs.existsSync(file.filePath)) {
            return res.status(404).json({
                message: "Physical file not found"
            });
        }

        return res.download(
            file.filePath,
            file.originalName,
            (error) => {

                if (error) {

                    if (res.headersSent) {
                        return next(error);
                    }

                    return res.status(500).json({
                        message: "Error downloading file",
                        error: error.message
                    });
                }

            }
        );

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid file ID format"
            });
        }

        return res.status(500).json({
            message: "Error downloading file",
            error: error.message
        });
    }
};




 // Get Project Files
const getProjectFiles = async (req, res) => {
    try {

        const project = await Project.findById(
            req.params.projectId
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const isAdmin = req.user.role === "admin";

        const isProjectCreator =
            project.createdBy &&
            project.createdBy.toString() === req.user.id;

        const isAssignedEmployee =
            project.assignedTo &&
            project.assignedTo.toString() === req.user.id;

        if (
            !isAdmin &&
            !isProjectCreator &&
            !isAssignedEmployee
        ) {
            return res.status(403).json({
                message: "You are not authorized to access this project"
            });
        }

        const files = await File.find({
            project: req.params.projectId
        })
        .populate("uploadedBy", "name email")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Project files fetched successfully",
            count: files.length,
            files
        });

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid project ID format"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Project validation failed",
                error: error.message
            });
        }

        return res.status(500).json({
            message: "Error fetching project files",
            error: error.message
        });
    }
};



// Get Task Files
const getTaskFiles = async (req, res) => {
    try {

        const task = await Task.findById(req.params.taskId)
            .populate("project");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (!task.project) {
            return res.status(404).json({
                message: "Associated project not found"
            });
        }

        const isAdmin = req.user.role === "admin";

        const isProjectCreator =
            task.project.createdBy &&
            task.project.createdBy.toString() === req.user.id;

        const isProjectEmployee =
            task.project.assignedTo &&
            task.project.assignedTo.toString() === req.user.id;

        const isTaskCreator =
            task.createdBy &&
            task.createdBy.toString() === req.user.id;

        const isTaskEmployee =
            task.assignedTo &&
            task.assignedTo.toString() === req.user.id;

        if (
            !isAdmin &&
            !isProjectCreator &&
            !isProjectEmployee &&
            !isTaskCreator &&
            !isTaskEmployee
        ) {
            return res.status(403).json({
                message: "You are not authorized to access these task files"
            });
        }

        const files = await File.find({
            task: req.params.taskId
        })
        .populate("uploadedBy", "name email")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Task files fetched successfully",
            count: files.length,
            files
        });

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid task ID format"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Task validation failed",
                error: error.message
            });
        }

        return res.status(500).json({
            message: "Error fetching task files",
            error: error.message
        });
    }
};



// Delete File
const deleteFile = async (req, res) => {
    try {

        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        // Admin can delete any file
        // Employee can delete only their own file
        if (
            req.user.role !== "admin" &&
            file.uploadedBy.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: "You are not authorized to delete this file"
            });
        }

        // Delete file record from database
        await File.findByIdAndDelete(req.params.id);

        // Delete physical file
        if (fs.existsSync(file.filePath)) {
            fs.unlinkSync(file.filePath);
        }

        return res.status(200).json({
            message: "File deleted successfully"
        });

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid file ID format"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "File validation failed",
                error: error.message
            });
        }

        return res.status(500).json({
            message: "Error deleting file",
            error: error.message
        });
    }
};



module.exports = {
    uploadFile,
    getMyFiles,
    downloadFile,
    getProjectFiles,
    getTaskFiles,
    deleteFile
};
