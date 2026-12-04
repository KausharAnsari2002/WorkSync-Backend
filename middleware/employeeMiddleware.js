
const employeeMiddleware = (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Not authorized, please login"
            });
        }

        if (req.user.role !== "employee") {
            return res.status(403).json({
                message: "Access denied. Employee only"
            });
        }

        next();

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = employeeMiddleware;
