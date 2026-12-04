
const express = require("express");
const router = express.Router();
const multer = require("multer");
const authMiddleware = require("../middleware/authmiddleware");

const {
    uploadFile,
    getMyFiles,
    downloadFile,
    getProjectFiles,
    getTaskFiles,
    deleteFile
} = require("../controllers/fileController");

const {
    upload,
    validateFileSignature
} = require("../config/multer");

// Upload File with Error Handling
router.post("/upload", authMiddleware, (req, res, next) => {

    upload.single("file")(req, res, (err) => {

        if (err instanceof multer.MulterError) {

            if (err.code === "LIMIT_FILE_SIZE") {
                return res.status(400).json({
                    message: "File size must not exceed 5 MB"
                });
            }

            return res.status(400).json({
                message: err.message
            });
        }

        if (err) {
            return res.status(400).json({
                message: err.message
            });
        }

        next();

    });

}, validateFileSignature, uploadFile);

// Get My Files
router.get("/my-files", authMiddleware, getMyFiles);

// Download File
router.get("/download/:id", authMiddleware, downloadFile);

// Get Project Files
router.get("/project/:projectId", authMiddleware, getProjectFiles);

// Get Task Files
router.get("/task/:taskId", authMiddleware, getTaskFiles);

// Delete File
router.delete("/delete/:id", authMiddleware, deleteFile);

module.exports = router;
