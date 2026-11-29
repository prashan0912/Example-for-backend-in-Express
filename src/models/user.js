const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: [true, "First Name is Required"], // true denote compulsory and index 1 denote erroe message thown when this field is Empty
      minlength: [5, "First name must be 5 character"],
      //to know more about validation search in google
      lowercase: true,
      trim: true,
      maxlength: [20, "given input must in less than 20"],
    },
    email: {
      type: String,
      required: [true, "user name is required"],
      trim: true,
      unique: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please fill a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "password should be provided"],
      minlength: [6, "password should be minimum 6 digit"],
      match: [
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        "please fill the password according to correct format",
      ],
    },
  },
  {
    timestamps: true,
  },
);

// userSchema.pre('save',async function (){
//     console.log("executing pre save hook");
//     // console.log(this)
//     const hashedPassword = await bcrypt.hash(this.password,10);
//     this.password=hashedPassword;
//     // console.log(this);
// })

// 


userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.model("User", userSchema); //collection

module.exports = User;
