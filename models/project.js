
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    startDate: {
        type: Date,
        required: true
    },

    deadline: {
        type: Date,
        required: true
    },

    status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending"
},

// Project Progress
progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
},

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Assigned Employee
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    }

}, { timestamps: true });

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
