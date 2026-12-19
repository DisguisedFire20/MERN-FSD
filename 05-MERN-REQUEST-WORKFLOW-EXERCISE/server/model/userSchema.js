const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, minlength: [2, 'Name must be at least 2 characters'] },
  email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true, unique: true, match: [emailPattern, 'Please provide a valid email'] },
  password: { type: String, required: [true, 'Password is required'], select: false, validate: { validator: (value) => passwordPattern.test(value), message: 'Password must be 8+ characters with upper, lower and special characters' } },
  age: { type: Number, required: [true, 'Age is required'], min: [18, 'Age must be 18 or above'], validate: { validator: Number.isInteger, message: 'Age must be a whole number' } },
  role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
}, { timestamps: true });

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('WorkflowUser', userSchema);
