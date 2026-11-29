const {registerUser} = require('../services/userService')

async function createUser(req, res) {
    try {
        const response = await registerUser(req.body)

         const { password, ...userData } = response._doc || response; //is se keval password me nhi jaega 

        return res.status(201).json({
            message: 'successfully registered the user',
            success: true,
            data: userData,
            error: {}
        })
    }
        catch (error) {
            const isDuplicateEmail = error && error.code === 11000;
            const statusCode = isDuplicateEmail ? 409 : (error.statusCode || 500);
            const message = isDuplicateEmail
                ? 'Email already registered'
                : (error.reason || 'Internal server error');

            return res.status(statusCode).json({
                success: false,
                message,
                data: {},
                error: {}
            })

        }
}


module.exports = {
    createUser
}