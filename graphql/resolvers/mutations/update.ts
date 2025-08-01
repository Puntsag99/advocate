import { MutationResolvers, UpdateTaskInput, Response } from "@/generated";
import { AddTaskModel } from "@/model";
import { GraphQLError } from "graphql";

export const updateTask: MutationResolvers["updateTask"] = async (
  _: unknown,
  { input }: { input: UpdateTaskInput }
) => {
  const { id, taskName, description, priority, tags, userId } = input;

  const task = await AddTaskModel.findById(id);
  if (!task) {
    throw new GraphQLError("Task олдсонгүй");
  }

  if (task.userId !== userId) {
    throw new GraphQLError("Unauthorized: Та энэ task-ийн эзэн биш байна");
  }

  try {
    await AddTaskModel.findByIdAndUpdate(
      id,
      {
        taskName,
        description,
        priority,
        tags,
      },
      { new: true }
    );
    return Response.Success;
  } catch (error) {
    console.error("Task update error:", error);

    if (error instanceof GraphQLError) {
      throw error;
    }

    throw new GraphQLError("Cannot update task");
  }
};
