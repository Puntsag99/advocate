import { Schema, model, Model, models } from "mongoose";

type AddTaskSchemaType = {
  taskName: string;
  description: string;
  isDone: boolean;
  priority: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  userId: string;
};

const AddTaskSchema = new Schema<AddTaskSchemaType>(
  {
    taskName: { type: String, required: true },
    description: { type: String, required: true },
    priority: { type: Number, required: true },
    tags: { type: [String], required: true },
    isDone: { type: Boolean, default: false },
    userId: { type: String, required: true },
  },
  { timestamps: true }
);

export const AddTaskModel: Model<AddTaskSchemaType> =
  models["AddTask"] || model("AddTask", AddTaskSchema);
