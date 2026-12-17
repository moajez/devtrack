const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters'],
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      minlength: [4, 'Description must be at least 4 characters'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['Active', 'On Hold', 'Completed'],
        message: 'Status must be Active, On Hold, or Completed',
      },
      default: 'Active',
    },
    category: {
      type: String,
      enum: ['Web', 'AI / ML', 'Mobile', 'Backend', 'DevOps', 'Other'],
      default: 'Web',
    },
    color: {
      type: String,
      default: '#635BFF',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
