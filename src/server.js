const express = require("express");

const serverConfig = require('serverConfig')
const app = express();

app.get('/',(req,res)=>{
  res.send('hello world!')
})

app.listen(serverConfig.PORT, () => {
  console.log("hello world");
});
