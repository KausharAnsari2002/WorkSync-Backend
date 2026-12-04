
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadDir = path.join(__dirname, "../uploads");

// Create uploads folder if it doesn't exist
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {

        const uniqueName = crypto.randomUUID() +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }

});

// Allowed file types
const allowedTypes = [
    "image/jpeg",
    "image/png",
    "application/pdf"
];

const allowedExtensions = [
    ".jpg",
    ".jpeg",
    ".png",
    ".pdf"
];

// Configure multer
const upload = multer({

    storage: storage,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, cb) => {

        const ext = path.extname(file.originalname).toLowerCase();

        if (
            allowedTypes.includes(file.mimetype) &&
            allowedExtensions.includes(ext)
        ) {
            cb(null, true);
        } else {
            cb(new Error(
                "Only PDF, PNG, JPG and JPEG files are allowed"
            ));
        }

    }

});

// Actual file signature validation
const validateFileSignature = async (req, res, next) => {

    try {

        if (!req.file) {
            return next();
        }

        const { fileTypeFromFile } = await import("file-type");

        const fileType = await fileTypeFromFile(req.file.path);

        if (
            !fileType ||
            !allowedTypes.includes(fileType.mime)
        ) {

            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                message: "Invalid file content"
            });

        }

        next();

    } catch (error) {

        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        next(error);

    }

};

module.exports = {
    upload,
    validateFileSignature
};
