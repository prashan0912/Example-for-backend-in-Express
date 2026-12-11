const express = require('express');

const {
  createUser,
  loginUser,
  getCurrentUser,
  getUsers,
} = require('../controllers/userController');

const validateRegister = require('../middlewares/validateRegister');
const validateLogin = require('../middlewares/validateLogin');
const { authenticate, requireAdmin } = require('../middlewares/authenticate');

const userRoute = express.Router();

userRoute.post('/', validateRegister, createUser);
userRoute.post('/login', validateLogin, loginUser);
userRoute.get('/me', authenticate, getCurrentUser);
userRoute.get('/', authenticate, requireAdmin, getUsers);

module.exports = userRoute  