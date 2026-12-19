const User = require('../model/userSchema');

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  age: user.age,
  role: user.role,
});

async function register(input) {
  const user = await User.create({ name: input.name, email: input.email, password: input.password, age: input.age, role: 'USER' });
  return publicUser(user);
}

const findByEmail = (email) => User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');

module.exports = { publicUser, register, findByEmail };
