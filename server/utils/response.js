module.exports = {
    answerRequest(response, status, describe = "Internal server error") {
        response.status(status || 500).json({response:describe});
    }
}