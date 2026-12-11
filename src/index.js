const express = require("express");
const userRoute = require('./routes/userRouter');
const menuRouter = require('./routes/menuRouter');
const orderRouter = require('./routes/orderRouter');
const serverConfig = require('./config/serverConfig');
const connectDB = require("./config/dbConfig");

// create variable to use the express function 
const app = express();

//
app.use(express.json())

// Test Routes
app.get('/Ping',(req,res)=>{
  res.send('hello world!')
})
// Routes 
app.use('/api/v1/users', userRoute);
app.use('/api/v1/menu', menuRouter);
app.use('/api/v1/orders', orderRouter);


async function startServer() {
  await connectDB();
  app.listen(serverConfig.PORT, () => {
    console.log("server is running in the post", serverConfig.PORT);
  });
}

startServer().catch((error) => {
  console.error("Failed to connect to the database:", error.message);
  process.exitCode = 1;
});
