import { MutationResolvers, AddTaskInput, Response } from "@/generated";
import { AddTaskModel } from "@/model";
import { GraphQLError } from "graphql";

export const createTask: MutationResolvers["createTask"] = async (
  _: unknown,
  { input }: { input: AddTaskInput }
) => {
  const { taskName, description, tags, userId } = input;

  try {
    const existingTask = await AddTaskModel.findOne({ userId, taskName });

    if (description && description.length < 10) {
      throw new GraphQLError("Урт нь 10-ас их байх ёстой");
    }

    if (existingTask) {
      throw new GraphQLError("Энэ taskName бүртгэгдсэн байна");
    }

    if (description === taskName) {
      throw new GraphQLError("Тайлбар бас taskName ижилхэн байж болохгүй");
    }

    if (tags && tags.length > 5) {
      throw new GraphQLError("Tags ийн урт 5-аас их биш байх ёстой.");
    }

    await AddTaskModel.create(input);

    return Response.Success;
  } catch (error) {
    console.error("Task creation error:", error);

    if (error instanceof GraphQLError) {
      throw error;
    }

    throw new GraphQLError("Cannot create task");
  }
};
