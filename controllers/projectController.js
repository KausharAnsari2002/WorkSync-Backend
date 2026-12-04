
const Project = require("../models/project");
const User = require("../models/users");

// Create Project
const createProject = async (req, res) => {
    try {
        const { title, description, startDate, deadline } = req.body;

        const project = await Project.create({
            title,
            description,
            startDate,
            deadline,
            createdBy: req.user.id
        });

        res.status(201).json({
            message: "Project created successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get All Projects
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            createdBy: req.user.id
        }).populate("assignedTo", "name email");

        res.status(200).json({
            projects
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get Single Project
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        }).populate("assignedTo", "name email");

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            project
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update Project
const updateProject = async (req, res) => {
    try {
        const project = await Project.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: req.user.id
            },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete Project
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            message: "Project deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Assign Employee To Project
const assignEmployee = async (req, res) => {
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

        // Find Project
        const project = await Project.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Assign Employee
      const id =    project.assignedTo = employee._id;
      console.log(id);

        await project.save();

        res.status(200).json({
            message: "Employee assigned successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Admin - Get All Projects
const getAllProjectsAdmin = async (req, res) => {
    try {
        const projects = await Project.find()
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email");

        res.status(200).json({
            message: "All projects fetched successfully",
            count: projects.length,
            projects
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Admin - Get Any Project By ID
const getProjectByIdAdmin = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email");

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            message: "Project fetched successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching project",
            error: error.message
        });
    }
};



const updateProjectAdmin = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const { title, description, startDate, deadline, status, assignedTo } = req.body;

        if (title !== undefined) project.title = title;
        if (description !== undefined) project.description = description;
        if (startDate !== undefined) project.startDate = startDate;
        if (deadline !== undefined) project.deadline = deadline;
        if (status !== undefined) project.status = status;
        if (assignedTo !== undefined) project.assignedTo = assignedTo;

        await project.save();

        const updatedProject = await Project.findById(project._id)
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email");

        res.status(200).json({
            message: "Project updated successfully by admin",
            project: updatedProject
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating project",
            error: error.message
        });
    }
};



// Admin - Delete Any Project
const deleteProjectAdmin = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        await Project.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Project deleted successfully by admin"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting project",
            error: error.message
        });
    }
};



module.exports = {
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
};
