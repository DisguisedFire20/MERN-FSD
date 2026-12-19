const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkflowUser', required: true },
  loanType: { type: String, required: [true, 'Loan type is required'], enum: { values: ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE'], message: 'Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE' } },
  amount: { type: Number, required: [true, 'Amount is required'], min: [10000, 'Amount must be between 10,000 and 10,000,000'], max: [10000000, 'Amount must be between 10,000 and 10,000,000'], validate: { validator: Number.isInteger, message: 'Amount must be a whole number' } },
  tenureMonths: { type: Number, required: [true, 'Tenure is required'], min: [6, 'Tenure must be a whole number from 6 to 360'], max: [360, 'Tenure must be a whole number from 6 to 360'], validate: { validator: Number.isInteger, message: 'Tenure must be a whole number from 6 to 360' } },
  purpose: { type: String, required: [true, 'Purpose is required'], trim: true, minlength: [10, 'Purpose must be 10 to 200 characters'], maxlength: [200, 'Purpose must be 10 to 200 characters'] },
  status: { type: String, enum: ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'], default: 'DRAFT' },
  submittedAt: { type: Date, default: undefined },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkflowUser', default: undefined },
  remarks: { type: String, trim: true, maxlength: [300, 'Remarks cannot exceed 300 characters'], default: undefined },
  reviewedAt: { type: Date, default: undefined },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: undefined },
}, { timestamps: true });

requestSchema.index({ user: 1, isDeleted: 1, createdAt: -1 });
requestSchema.index({ status: 1, isDeleted: 1, createdAt: -1 });

module.exports = mongoose.model('WorkflowRequest', requestSchema);
