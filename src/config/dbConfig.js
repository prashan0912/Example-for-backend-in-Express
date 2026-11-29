const mongoose = require('mongoose');
const serverConfig = require('./serverConfig')

// function for establishing connection between DB and project 
async function connectDB(){
    if (!serverConfig.DB_URL) {
        throw new Error('DB_LINK is missing or empty in .env');
    }

    await mongoose.connect(serverConfig.DB_URL)
    console.log("connection established to the DataBase Server");
}
module.exports = connectDB;