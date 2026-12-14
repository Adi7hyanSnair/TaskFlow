const notFound = (req, res, next) => {
    const error = new Error(
        `Route not found: ${req.originalUrl}`
    )

    error.statusCode = 404

    next(error)
}

const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err)
    }

    const statusCode =
        err.statusCode || err.status || 500

    console.error(err.message)

    res.status(statusCode).json({
        message:
            statusCode >= 500 &&
            process.env.NODE_ENV === 'production'
                ? 'Internal server error'
                : err.message,

        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack
        })
    })
}

module.exports = {
    notFound,
    errorHandler
}