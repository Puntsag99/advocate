import { createTask } from "./mutations/say-hello";
import { updateTask } from "./mutations/update";
import { getAllTasks } from "./queries/hello-query";
import { getFinishedTasksLists } from "./queries/hello-query";

export const resolvers = {
  Query: {
    getAllTasks,
    getFinishedTasksLists,
  },
  Mutation: {
    createTask,
    updateTask,
  },
};
