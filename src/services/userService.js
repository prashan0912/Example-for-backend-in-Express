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

const {
    findUser,
    createUser,
    findPublicUserById,
    findAllPublicUsers,
    countAllUsers,
} = require("../repositories/userRepository");
const {
    parsePaginationParams,
    buildPaginationMeta,
} = require("../utils/pagination");

//for login user 
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const serverConfig = require("../config/serverConfig");

function stripPassword(userDocument) {
    const rawUser = typeof userDocument.toObject === "function"
        ? userDocument.toObject()
        : (userDocument._doc || userDocument);
    const { password, ...publicUser } = rawUser;
    return publicUser;
}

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
    try {
        const newUser = await createUser({
            userName: userDetails.userName,
            email: userDetails.email,
            password: userDetails.password,
            role: userDetails.role
        });
        if (!newUser) {
            throw {
                reason: "something went wrong, cannot create user",
                statusCode: 500
            }
        }
        return stripPassword(newUser);
    } catch (error) {
        if (error && error.code === 11000) {
            throw {
                reason: "Email already registered",
                statusCode: 409,
            };
        }
        throw error;
    }
}

async function authenticateUser(credentials = {}) {
    const email = typeof credentials.email === "string"
        ? credentials.email.trim().toLowerCase()
        : "";
    const password = credentials.password;

    if (!email || typeof password !== "string") {
        throw {
            reason: "Email and password are required",
            statusCode: 400,
        };
    }

    if (!serverConfig.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    const user = await findUser({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw {
            reason: "Invalid email or password",
            statusCode: 401,
        };
    }

    const token = jwt.sign(
        { sub: user._id.toString(), role: user.role || "user" },
        serverConfig.JWT_SECRET,
        { expiresIn: "15m" },
    );

    return {
        token,
        user: {
            userName: user.userName,
            email: user.email,
        },
    };
}


async function getPublicUser(id) {
    const user = await findPublicUserById(id);
    if (!user) {
        throw {
            reason: "User not found",
            statusCode: 404,
        };
    }
    return user;
}

async function getAllPublicUsers(query = {}) {
    const filter = { role: "user" };
    const { page, limit, skip } = parsePaginationParams(query, { defaultLimit: 10 });
    const [users, totalItems] = await Promise.all([
        findAllPublicUsers({ filter, skip, limit }),
        countAllUsers(filter),
    ]);

    return {
        users,
        pagination: buildPaginationMeta({ totalItems, page, limit }),
    };
}

module.exports = {
    registerUser,
    authenticateUser,
    getPublicUser,
    getAllPublicUsers,
};