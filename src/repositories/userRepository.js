const User = require("../models/user");

async function findUser(parameters) {
  try {
    const response = await User.findOne({ ...parameters });
    return response; //shayad true ya false
  } catch (error) {
    console.log("user already exist", error);
    throw error; //error propagate karo
  }
}

async function createUser(userDetails) {
  try {
    const response = await User.create(userDetails);
    return response;
  } catch (error) {
    console.log(error, "error in creating user");
    throw error; // error propagate karo
  }
}

async function findPublicUserById(id) {
  return User.findById(id).select("userName email -_id");
}

async function findAllPublicUsers({ filter = {}, skip = 0, limit = 10 } = {}) {
  return User.find(filter)
    .select("userName email role -_id")
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit);
}

async function countAllUsers(filter = {}) {
  return User.countDocuments(filter);
}
// return data details of created user
module.exports = {
  findUser,
  createUser,
  findPublicUserById,
  findAllPublicUsers,
  countAllUsers,
};
