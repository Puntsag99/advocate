import { QueryResolvers } from "@/generated";
import { AddTaskModel } from "@/model";
import { GraphQLError } from "graphql";

export const getAllTasks: QueryResolvers["getAllTasks"] = async () => {
  return await AddTaskModel.find();
};

export const getFinishedTasksLists: QueryResolvers["getFinishedTasksLists"] =
  async (_: unknown, { userId }: { userId: string }) => {
    const anyTask = await AddTaskModel.exists({ userId });
    if (!anyTask) {
      throw new GraphQLError("User not found");
    }

    return await AddTaskModel.find({ userId, isDone: true });
  };
