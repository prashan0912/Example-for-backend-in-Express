const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: [true, "First Name is Required"], // true denote compulsory and index 1 denote erroe message thown when this field is Empty
      minlength: [2, "First name must be 5 character"],
      //to know more about validation search in google
      lowercase: true,
      trim: true,
      maxlength: [20, "given input must in less than 20"],
    },
    email: {
      type: String,
      required: [true, "user name is required"],
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please fill a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "password should be provided"],
      minlength: [6, "password should be minimum 6 digit"],
      match:[/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/ , 'please fill the password according to correct format']
    },
  },
  {
    timestamps: true,
  },
);
