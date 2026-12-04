
const Project = require("../models/project");
const Task = require("../models/task");
const User = require("../models/users");

// Get Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {

        // Total Users (Admin + Employee)
        const totalUsers = await User.countDocuments();

        // Total Admins
        const totalAdmins = await User.countDocuments({
            role: "admin"
        });

        // Total Projects
        const totalProjects = await Project.countDocuments();

        // Total Employees
        const totalEmployees = await User.countDocuments({
            role: "employee"
        });

        // Total Tasks
        const totalTasks = await Task.countDocuments();

        // Pending Tasks
        const pendingTasks = await Task.countDocuments({
            status: "Pending"
        });

        // In Progress Tasks
        const inProgressTasks = await Task.countDocuments({
            status: "In Progress"
        });

        // Completed Tasks
        const completedTasks = await Task.countDocuments({
            status: "Completed"
        });
        // Task Completion Percentage
          const taskCompletionPercentage = totalTasks === 0? 0: Math.round((completedTasks / totalTasks) * 100);

        res.status(200).json({
            message: "Dashboard statistics fetched successfully",
            stats: {
                totalUsers,
                totalAdmins,
                totalEmployees,
                totalProjects,
                totalTasks,
                pendingTasks,
                inProgressTasks,
                completedTasks,
                taskCompletionPercentage
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching dashboard statistics",
            error: error.message
        });
    }
};

// Get Employee Dashboard Function
const getEmployeeDashboard = async (req, res) => {
    try {
        const employeeId = req.user.id;

        const totalTasks = await Task.countDocuments({
            assignedTo: employeeId
        });

        const pendingTasks = await Task.countDocuments({
            assignedTo: employeeId,
            status: "Pending"
        });

        const inProgressTasks = await Task.countDocuments({
            assignedTo: employeeId,
            status: "In Progress"
        });

        const completedTasks = await Task.countDocuments({
            assignedTo: employeeId,
            status: "Completed"
        });

        res.status(200).json({
            message: "Employee dashboard fetched successfully",
            totalTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching employee dashboard",
            error: error.message
        });
    }
};


 // Admin - Project Wise Progress
const getProjectWiseProgress = async (req, res) => {
    try {

        const projects = await Project.find();

        const projectProgress = await Promise.all(
            projects.map(async (project) => {

                const totalTasks = await Task.countDocuments({
                    project: project._id
                });

                const completedTasks = await Task.countDocuments({
                    project: project._id,
                    status: "Completed"
                });

                const pendingTasks = await Task.countDocuments({
                    project: project._id,
                    status: "Pending"
                });

                const inProgressTasks = await Task.countDocuments({
                    project: project._id,
                    status: "In Progress"
                });

                const completionPercentage = totalTasks === 0
                    ? 0
                    : Math.round((completedTasks / totalTasks) * 100);

                return {
                    projectTitle: project.title,
                    totalTasks,
                    completedTasks,
                    pendingTasks,
                    inProgressTasks,
                    completionPercentage
                };
            })
        );

        res.status(200).json({
            message: "Project progress fetched successfully",
            projects: projectProgress
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching project progress",
            error: error.message
        });
    }
};


// Admin - Employee Performance Report
const getEmployeePerformance = async (req, res) => {
    try {

        const employees = await User.find({
            role: "employee"
        }).select("name email");

        const employeePerformance = await Promise.all(
            employees.map(async (employee) => {

                const totalTasks = await Task.countDocuments({
                    assignedTo: employee._id
                });

                const completedTasks = await Task.countDocuments({
                    assignedTo: employee._id,
                    status: "Completed"
                });

                const pendingTasks = await Task.countDocuments({
                    assignedTo: employee._id,
                    status: "Pending"
                });

                const inProgressTasks = await Task.countDocuments({
                    assignedTo: employee._id,
                    status: "In Progress"
                });

                const completionPercentage = totalTasks === 0
                    ? 0
                    : Math.round((completedTasks / totalTasks) * 100);

                return {
                    employeeId: employee._id,
                    name: employee.name,
                    email: employee.email,
                    totalTasks,
                    completedTasks,
                    pendingTasks,
                    inProgressTasks,
                    completionPercentage
                };
            })
        );

        res.status(200).json({
            message: "Employee performance fetched successfully",
            employees: employeePerformance
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching employee performance",
            error: error.message
        });
    }
};


// Admin - Recent Activities
const getRecentActivities = async (req, res) => {
    try {

        const recentProjects = await Project.find()
            .sort({ updatedAt: -1 })
            .limit(5)
            .select("title createdAt updatedAt");

        const recentTasks = await Task.find()
            .sort({ updatedAt: -1 })
            .limit(5)
            .select("title createdAt updatedAt");

        const projectActivities = recentProjects.map((project) => ({
            type: "Project",
            title: project.title,
            createdAt: project.createdAt,
            updatedAt: project.updatedAt
        }));

        const taskActivities = recentTasks.map((task) => ({
            type: "Task",
            title: task.title,
            createdAt: task.createdAt,
            updatedAt: task.updatedAt
        }));

        const activities = [
            ...projectActivities,
            ...taskActivities
        ]
        .sort((a, b) =>
            new Date(b.updatedAt) - new Date(a.updatedAt)
        )
        .slice(0, 10);

        res.status(200).json({
            message: "Recent activities fetched successfully",
            count: activities.length,
            activities
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching recent activities",
            error: error.message
        });
    }
};


 // Admin - Task Status Summary
const getTaskStatusSummary = async (req, res) => {
    try {

        // Total Tasks
        const totalTasks = await Task.countDocuments();

        // Pending Tasks
        const pendingTasks = await Task.countDocuments({
            status: "Pending"
        });

        // In Progress Tasks
        const inProgressTasks = await Task.countDocuments({
            status: "In Progress"
        });

        // Completed Tasks
        const completedTasks = await Task.countDocuments({
            status: "Completed"
        });

        // Calculate Percentages
        const pendingPercentage = totalTasks === 0
            ? 0
            : Math.round((pendingTasks / totalTasks) * 100);

        const inProgressPercentage = totalTasks === 0
            ? 0
            : Math.round((inProgressTasks / totalTasks) * 100);

        const completedPercentage = totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        res.status(200).json({
            message: "Task status summary fetched successfully",
            totalTasks,

            statusSummary: {
                pending: {
                    count: pendingTasks,
                    percentage: pendingPercentage
                },

                inProgress: {
                    count: inProgressTasks,
                    percentage: inProgressPercentage
                },

                completed: {
                    count: completedTasks,
                    percentage: completedPercentage
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching task status summary",
            error: error.message
        });
    }
};



 // Admin - Monthly Task Trends
const getTaskTrends = async (req, res) => {
    try {

        // Get current date
        const currentDate = new Date();

        // Get date 12 months ago
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 11);
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);

        // Monthly Tasks Created
        const tasksCreated = await Task.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lte: currentDate
                    }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1
                }
            }
        ]);

        // Monthly Tasks Completed
        const tasksCompleted = await Task.aggregate([
            {
                $match: {
                    status: "Completed",
                    updatedAt: {
                        $gte: startDate,
                        $lte: currentDate
                    }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$updatedAt" },
                        month: { $month: "$updatedAt" }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1
                }
            }
        ]);

        res.status(200).json({
            message: "Monthly task trends fetched successfully",
            tasksCreated,
            tasksCompleted
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching monthly task trends",
            error: error.message
        });
    }
};


// Admin - Project Analytics
const getProjectAnalytics = async (req, res) => {
    try {

        // Current Date
        const currentDate = new Date();

        // Total Projects
        const totalProjects = await Project.countDocuments();

        // Pending Projects
        const pendingProjects = await Project.countDocuments({
            status: "Pending"
        });

        // Active Projects
        const activeProjects = await Project.countDocuments({
            status: "In Progress"
        });

        // Completed Projects
        const completedProjects = await Project.countDocuments({
            status: "Completed"
        });

        // Overdue Projects
        const overdueProjects = await Project.countDocuments({
            deadline: { $lt: currentDate },
            status: { $ne: "Completed" }
        });

        // Project Completion Percentage
        const completionPercentage = totalProjects === 0
            ? 0
            : Math.round((completedProjects / totalProjects) * 100);

        res.status(200).json({
            message: "Project analytics fetched successfully",

            analytics: {
                totalProjects,
                pendingProjects,
                activeProjects,
                completedProjects,
                overdueProjects,
                completionPercentage
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching project analytics",
            error: error.message
        });
    }
};


// Admin - Overdue Tasks
const getOverdueTasks = async (req, res) => {
    try {

        // Current Date
        const currentDate = new Date();

        // Find Overdue Tasks
        const overdueTasks = await Task.find({
            dueDate: { $lt: currentDate },
            status: { $ne: "Completed" }
        })
        .populate("assignedTo", "name email")
        .populate("project", "title")
        .sort({ dueDate: 1 });

        // Total Overdue Tasks
        const totalOverdueTasks = overdueTasks.length;

        // Add Days Overdue
        const tasks = overdueTasks.map((task) => {

            const daysOverdue = Math.floor(
                (currentDate - new Date(task.dueDate)) /
                (1000 * 60 * 60 * 24)
            );

            return {
                _id: task._id,
                title: task.title,
                description: task.description,
                status: task.status,
                dueDate: task.dueDate,
                daysOverdue,
                assignedTo: task.assignedTo,
                project: task.project
            };
        });

        res.status(200).json({
            message: "Overdue tasks fetched successfully",
            totalOverdueTasks,
            tasks
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching overdue tasks",
            error: error.message
        });
    }
};


module.exports = {
    getDashboardStats,
    getEmployeeDashboard,
    getProjectWiseProgress,
    getEmployeePerformance,
    getRecentActivities,
    getTaskStatusSummary,
    getTaskTrends,
    getProjectAnalytics,
    getOverdueTasks
};
