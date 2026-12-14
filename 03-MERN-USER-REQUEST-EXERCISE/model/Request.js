
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    // User who created the loan request
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },

    // Type of loan
    loanType: {
      type: String,
      enum: {
        values: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
        message: "Invalid loan type",
      },
      required: [true, "Loan type is required"],
    },

    // Loan amount
    amount: {
      type: Number,
      required: [true, "Loan amount is required"],
      min: [10000, "Minimum loan amount is 10000"],
      max: [10000000, "Maximum loan amount is 10000000"],
    },

    // Loan repayment tenure in months
    tenureMonths: {
      type: Number,
      required: [true, "Loan tenure is required"],
      min: [6, "Minimum tenure is 6 months"],
      max: [360, "Maximum tenure is 360 months"],
      validate: {
        validator: Number.isInteger,
        message: "Tenure must be a whole number of months",
      },
    },

    // Reason for requesting the loan
    purpose: {
      type: String,
      required: [true, "Loan purpose is required"],
      trim: true,
      minlength: [10, "Purpose must contain at least 10 characters"],
      maxlength: [200, "Purpose cannot exceed 200 characters"],
    },

    // Request status
    status: {
      type: String,
      enum: {
        values: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"],
        message: "Invalid request status",
      },
      default: "PENDING",
    },

    // Admin who reviewed the request
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Admin remarks
    remarks: {
      type: String,
      trim: true,
      default: "",
    },

    // Date when admin reviewed the request
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Export Request model
const Request = mongoose.model("Request", requestSchema);

module.exports = Request;
