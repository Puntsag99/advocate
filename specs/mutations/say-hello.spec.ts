import { createTask } from "@/graphql/resolvers/mutations/say-hello";
import { AddTaskModel } from "@/model";
import { GraphQLError } from "graphql";
import { Response } from "@/generated";

const createTaskFunction = createTask as any;

jest.mock("@/model", () => ({
  AddTaskModel: {
    create: jest.fn(),
    findOne: jest.fn(),
  },
}));

jest.mock("@/generated", () => ({
  Response: {
    Success: "SUCCESS",
  },
}));

describe("createTask", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("амжилттай тохиолдол", () => {
    it("task-ийг амжилттай үүсгэх ёстой", async () => {
      const input = {
        taskName: "Test Task",
        description: "Энэ бол тест тайлбар юм",
        userId: "user123",
        tags: ["test", "example"],
      };

      (AddTaskModel.findOne as jest.Mock).mockResolvedValue(null);
      (AddTaskModel.create as jest.Mock).mockResolvedValue({});

      const result = await createTaskFunction(null, { input });

      expect(result).toBe(Response.Success);
      expect(AddTaskModel.findOne).toHaveBeenCalledWith({
        userId: input.userId,
        taskName: input.taskName,
      });
      expect(AddTaskModel.create).toHaveBeenCalledWith(input);
    });

    it("description байхгүй үед амжилттай ажиллах ёстой", async () => {
      const input = {
        taskName: "Test Task",
        userId: "user123",
        tags: ["test"],
      };

      (AddTaskModel.findOne as jest.Mock).mockResolvedValue(null);
      (AddTaskModel.create as jest.Mock).mockResolvedValue({});

      const result = await createTaskFunction(null, { input });

      expect(result).toBe(Response.Success);
    });
  });

  describe("validation алдааны тохиолдол", () => {
    it("description 10-аас бага үед алдаа өгөх ёстой", async () => {
      const input = {
        taskName: "Test Task",
        description: "Бага",
        userId: "user123",
      };

      (AddTaskModel.findOne as jest.Mock).mockResolvedValue(null);

      await expect(createTaskFunction(null, { input })).rejects.toThrow(
        new GraphQLError("Урт нь 10-ас их байх ёстой")
      );
    });

    it("ижил taskName байвал алдаа өгөх ёстой", async () => {
      const input = {
        taskName: "Test Task",
        description: "Энэ бол тест тайлбар юм",
        userId: "user123",
      };

      const existingTask = {
        _id: "existing123",
        taskName: "Test Task",
        userId: "user123",
      };

      (AddTaskModel.findOne as jest.Mock).mockResolvedValue(existingTask);

      await expect(createTaskFunction(null, { input })).rejects.toThrow(
        new GraphQLError("Энэ taskName бүртгэгдсэн байна")
      );
    });

    it("description болон taskName ижил үед алдаа өгөх ёстой", async () => {
      const input = {
        taskName: "Ижил утга",
        description: "Ижил утга",
        userId: "user123",
      };

      (AddTaskModel.findOne as jest.Mock).mockResolvedValue(null);

      await expect(createTaskFunction(null, { input })).rejects.toThrow(
        new GraphQLError("Тайлбар бас taskName ижилхэн байж болохгүй")
      );
    });

    it("tags 5-аас их үед алдаа өгөх ёстой", async () => {
      const input = {
        taskName: "Test Task",
        description: "Энэ бол тест тайлбар юм",
        userId: "user123",
        tags: ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6"],
      };

      (AddTaskModel.findOne as jest.Mock).mockResolvedValue(null);

      await expect(createTaskFunction(null, { input })).rejects.toThrow(
        new GraphQLError("Tags ийн урт 5-аас их биш байх ёстой.")
      );
    });
  });

  describe("database алдааны тохиолдол", () => {
    it("database алдаа гарвал ерөнхий алдаа өгөх ёстой", async () => {
      const input = {
        taskName: "Test Task",
        description: "Энэ бол тест тайлбар юм",
        userId: "user123",
      };

      (AddTaskModel.findOne as jest.Mock).mockResolvedValue(null);
      (AddTaskModel.create as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      await expect(createTaskFunction(null, { input })).rejects.toThrow(
        new GraphQLError("Cannot create task")
      );
    });
  });
});
