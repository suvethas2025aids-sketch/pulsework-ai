import mongoose from "mongoose";

export const TASK_PRIORITIES = ["high", "medium", "low"];
export const TASK_STATUSES = ["todo", "in-progress", "done"];

export function isValidDueDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

function transformTask(_doc, ret) {
  ret.id = ret._id.toString();
  delete ret._id;
  delete ret.__v;
  return ret;
}

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    priority: {
      type: String,
      required: [true, "Priority is required"],
      enum: {
        values: TASK_PRIORITIES,
        message: "Priority must be high, medium, or low",
      },
      default: "medium",
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: {
        values: TASK_STATUSES,
        message: "Status must be todo, in-progress, or done",
      },
      default: "todo",
    },
    assignee: {
      type: String,
      required: [true, "Assignee name is required"],
      trim: true,
      minlength: [2, "Assignee name must be at least 2 characters"],
      maxlength: [50, "Assignee name cannot exceed 50 characters"],
    },
    assigneeUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    dueDate: {
      type: String,
      required: [true, "Due date is required"],
      trim: true,
      validate: {
        validator: isValidDueDate,
        message: "Due date must be a valid YYYY-MM-DD date",
      },
    },
    tags: {
      type: [String],
      default: [],
    },
    attachment: {
      url:      { type: String, default: null }, // Cloudinary HTTPS URL
      publicId: { type: String, default: null }, // Cloudinary public_id
    },
  },
  {
    timestamps: true,
    toJSON: { transform: transformTask },
    toObject: { transform: transformTask },
  }
);

taskSchema.index({ status: 1, priority: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ assigneeUser: 1 });
taskSchema.index({ createdAt: -1 });

const Task =
  mongoose.models.Task || mongoose.model("Task", taskSchema);

export default Task;
