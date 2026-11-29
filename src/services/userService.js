// const { findUser, createUser } = require("../repositories/userRepository");

// async function registerUser(userDetails) {
//     // console.log('hitting service layer', userDetails)
//     const user = await findUser({
//         email: userDetails.email,
//     });
//     //if user found
//     if (user) {
//         throw {
//             reason: 'User with given Email and mobile Number already exist',
//             statusCode: 400,
//         }
//     }
//     //         // if user not found create new user
//     const newUser = await createUser({
//         userName:userDetails.userName,
//         email: userDetails.email,
//         password: userDetails.password,
//     });
//     if (!newUser) {
//         throw {
//             reason: "something went wrong, cannot create user",
//             statusCode: 500
//         }
//     }
//     return newUser
// }
// module.exports = {
//     registerUser,
// };

// YHA PAR race condition ho rha tha to email schema me unique likhna jaruri hai or 

const { findUser, createUser } = require("../repositories/userRepository");

async function registerUser(userDetails) {
    // console.log('hitting service layer', userDetails)
    const user = await findUser({
        email: userDetails.email,
    });
    //if user found
    if (user) {
        throw {
            reason: 'User with given Email already exist',
            statusCode: 400,
        }
    }
    //         // if user not found create new user
    const newUser = await createUser({
        userName:userDetails.userName,
        email: userDetails.email,
        password: userDetails.password,
    });
    if (!newUser) {
        throw {
            reason: "something went wrong, cannot create user",
            statusCode: 500
        }
    }
    return newUser
}
module.exports = {
    registerUser,
};