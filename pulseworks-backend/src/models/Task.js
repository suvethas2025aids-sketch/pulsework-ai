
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

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: "medium",
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: "todo",
    },
    assignee: {
      type: String,
      required: true,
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
      required: true,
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
  { timestamps: true }
);

const Task =
  mongoose.models.Task || mongoose.model("Task", taskSchema);

export default Task;
