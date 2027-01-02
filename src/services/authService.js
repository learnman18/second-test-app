
const prisma = require('../../config/prisma');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const JWT_SECRET = process.env.JWT_SECRET;

// const hashPassword = async (password) => {
//     const saltRounds = 10;
//     const hashedPassword = await bcrypt.hash(password, saltRounds);
//     return hashedPassword;
// }

//so now we will create user from the registerUser function and we will hash the password before saving it
//to the database. We will use bcrypt to hash the password. We will also create a loginUserService function to
//login the user. We will compare the hashed password with the password entered by the user. If they match, we
//will return the user object. If they don't match, we will throw an error.

//in place of using POST /users from userService.js to create user, we will use POST /auth/register to register user and
//POST /auth/login to login user.

const registerUser = async (userData) => {
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  const user = await prisma.user.create({
    data: {
      user_name: userData.user_name,
      user_email: userData.user_email,
      password: hashedPassword,
      user_role: 'user',
      // user_role: userData.user_role || 'user', // Default role is 'user' if not provided
    },
    select: {
      user_id: true,
      user_name: true,
      user_email: true,
      user_role: true,
    }
  });
  return user;
};

const loginUser = async (userData) => {
  const { user_email, password } = userData;
  // console.log("user_email", user_email);
  // console.log("password", password); // Q. what if someone console it aur add a debugger on this line wouldn't they find the password?
  const user = await prisma.user.findUnique({
    where: {
      user_email,
    },
  });
  // console.log("user", user);
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }
  //here we are creating JWT payload.
  const token = jwt.sign({
    userId: user.user_id,
    userEmail: user.user_email,
    userRole: user.user_role,
    tokenVersion: user.tokenVersion, //added tokenVersion to JWT payload to handle logout and password change scenarios.
  }, JWT_SECRET, { expiresIn: '10m' });

  return token;

}

module.exports = { registerUser, loginUser };