const {
    registerUser,
    authenticateUser,
    getPublicUser,
    getAllPublicUsers,
} = require('../services/userService');

const { sendSuccess, sendError } = require('../utils/httpResponse');

async function createUser(req, res) {
    try {
        const userData = await registerUser(req.body);
        return sendSuccess(res, 201, userData, 'successfully registered the user');
    } catch (error) {
        return sendError(res, error);
    }
}

async function loginUser(req, res) {
    try {
        const data = await authenticateUser(req.body);
        return sendSuccess(res, 200, data);
    } catch (error) {
        return sendError(res, error);
    }
}

async function getCurrentUser(req, res) {
    try {
        const user = await getPublicUser(req.auth.userId);
        return sendSuccess(res, 200, user);
    } catch (error) {
        return sendError(res, error);
    }
}

async function getUsers(req, res) {
    try {
        const result = await getAllPublicUsers(req.query);
        return sendSuccess(res, 200, result);
    } catch (error) {
        return sendError(res, error);
    }
}

module.exports = {
    createUser,
    loginUser,
    getCurrentUser,
    getUsers
};