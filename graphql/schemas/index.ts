import { gql } from "graphql-tag";

export const typeDefs = gql`
  scalar DateTime

  enum Response {
    Success
    NOT_FOUND
  }

  type Task {
    id: String
    taskName: String
    description: String
    isDone: Boolean
    priority: Int
    userId: String
    createdAt: DateTime
    updatedAt: DateTime
    tags: [String]
  }

  input AddTaskInput {
    taskName: String!
    description: String
    priority: Int
    tags: [String]
    userId: String!
  }

  input UpdateTaskInput {
    userId: String!
    id: ID!
    taskName: String
    description: String
    isDone: Boolean
    priority: Int
    tags: [String]
  }

  type Mutation {
    createTask(input: AddTaskInput!): Response!
    updateTask(input: UpdateTaskInput!): Response!
  }

  type Query {
    getAllTasks: [Task!]!
    getFinishedTasksLists(userId: String!): [Task!]!
  }
`;
