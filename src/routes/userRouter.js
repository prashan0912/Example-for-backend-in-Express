const express = require('express');

const { createUser } = require('../controllers/userController'); //importing the controller function
const validateRegister = require('../middlewares/validateRegister');

const userRoute = express.Router();

userRoute.post('/', validateRegister, createUser)//this is a route registration 

module.exports = userRoute 