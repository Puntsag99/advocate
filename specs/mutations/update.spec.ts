import { updateTask } from "@/graphql/resolvers/mutations/update";
import { AddTaskModel } from "@/model";
import { GraphQLError } from "graphql";
import { Response } from "@/generated";

const updateTaskFunction = updateTask as any;

jest.mock("@/model", () => ({
  AddTaskModel: {
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  },
}));

jest.mock("@/generated", () => ({
  Response: {
    Success: "SUCCESS",
  },
}));

describe("updateTask mutation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("амжилттай тохиолдол", () => {
    it("task-ийг амжилттай шинэчлэх ёстой", async () => {
      const mockInput = {
        id: "task123",
        taskName: "Updated Task",
        description: "Энэ бол шинэчилсэн тайлбар юм",
        priority: 2,
        tags: ["updated", "test"],
        userId: "user123",
      };

      const mockTask = {
        _id: "task123",
        taskName: "Old Task",
        description: "Old description",
        priority: 1,
        tags: ["old"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(mockTask);
      (AddTaskModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockTask);

      const result = await updateTaskFunction(null, { input: mockInput });

      expect(result).toBe(Response.Success);
      expect(AddTaskModel.findById).toHaveBeenCalledWith(mockInput.id);
      expect(AddTaskModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockInput.id,
        {
          taskName: mockInput.taskName,
          description: mockInput.description,
          priority: mockInput.priority,
          tags: mockInput.tags,
        },
        { new: true }
      );
    });

    it("зөвхөн зарим талбаруудыг шинэчлэх үед амжилттай ажиллах ёстой", async () => {
      const mockInput = {
        id: "task123",
        taskName: "Updated Task",
        description: undefined,
        priority: undefined,
        tags: undefined,
        userId: "user123",
      };

      const mockTask = {
        _id: "task123",
        taskName: "Old Task",
        description: "Old description",
        priority: 1,
        tags: ["old"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(mockTask);
      (AddTaskModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockTask);

      const result = await updateTaskFunction(null, { input: mockInput });

      expect(result).toBe(Response.Success);
      expect(AddTaskModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockInput.id,
        {
          taskName: mockInput.taskName,
          description: undefined,
          priority: undefined,
          tags: undefined,
        },
        { new: true }
      );
    });
  });

  describe("алдааны тохиолдолууд", () => {
    it("task олдохгүй үед алдаа өгөх ёстой", async () => {
      const mockInput = {
        id: "nonexistent123",
        taskName: "Updated Task",
        description: "Test description",
        priority: 1,
        tags: ["test"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        updateTaskFunction(null, { input: mockInput })
      ).rejects.toThrow(new GraphQLError("Task олдсонгүй"));
    });

    it("өөр хэрэглэгчийн task-ийг шинэчлэх гэж оролдох үед алдаа өгөх ёстой", async () => {
      const mockInput = {
        id: "task123",
        taskName: "Updated Task",
        description: "Test description",
        priority: 1,
        tags: ["test"],
        userId: "user456",
      };

      const mockTask = {
        _id: "task123",
        taskName: "Old Task",
        description: "Old description",
        priority: 1,
        tags: ["old"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(mockTask);

      await expect(
        updateTaskFunction(null, { input: mockInput })
      ).rejects.toThrow(
        new GraphQLError("Unauthorized: Та энэ task-ийн эзэн биш байна")
      );
    });

    it("database алдаа гарвал ерөнхий алдаа өгөх ёстой", async () => {
      const mockInput = {
        id: "task123",
        taskName: "Updated Task",
        description: "Test description",
        priority: 1,
        tags: ["test"],
        userId: "user123",
      };

      const mockTask = {
        _id: "task123",
        taskName: "Old Task",
        description: "Old description",
        priority: 1,
        tags: ["old"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(mockTask);
      (AddTaskModel.findByIdAndUpdate as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        updateTaskFunction(null, { input: mockInput })
      ).rejects.toThrow(new GraphQLError("Cannot update task"));
    });
  });

  describe("хязгаарын тохиолдолууд", () => {
    it("priority 0 үед амжилттай ажиллах ёстой", async () => {
      const mockInput = {
        id: "task123",
        taskName: "Updated Task",
        description: "Test description",
        priority: 0,
        tags: ["test"],
        userId: "user123",
      };

      const mockTask = {
        _id: "task123",
        taskName: "Old Task",
        description: "Old description",
        priority: 1,
        tags: ["old"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(mockTask);
      (AddTaskModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockTask);

      const result = await updateTaskFunction(null, { input: mockInput });

      expect(result).toBe(Response.Success);
    });

    it("priority 10 үед амжилттай ажиллах ёстой", async () => {
      const mockInput = {
        id: "task123",
        taskName: "Updated Task",
        description: "Test description",
        priority: 10,
        tags: ["test"],
        userId: "user123",
      };

      const mockTask = {
        _id: "task123",
        taskName: "Old Task",
        description: "Old description",
        priority: 1,
        tags: ["old"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(mockTask);
      (AddTaskModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockTask);

      const result = await updateTaskFunction(null, { input: mockInput });

      expect(result).toBe(Response.Success);
    });

    it("хоосон tags массив үед амжилттай ажиллах ёстой", async () => {
      const mockInput = {
        id: "task123",
        taskName: "Updated Task",
        description: "Test description",
        priority: 1,
        tags: [],
        userId: "user123",
      };

      const mockTask = {
        _id: "task123",
        taskName: "Old Task",
        description: "Old description",
        priority: 1,
        tags: ["old"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(mockTask);
      (AddTaskModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockTask);

      const result = await updateTaskFunction(null, { input: mockInput });

      expect(result).toBe(Response.Success);
    });
  });

  describe("validation тохиолдолууд", () => {
    it("id байхгүй үед алдаа өгөх ёстой", async () => {
      const mockInput = {
        id: "",
        taskName: "Updated Task",
        description: "Test description",
        priority: 1,
        tags: ["test"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        updateTaskFunction(null, { input: mockInput })
      ).rejects.toThrow(new GraphQLError("Task олдсонгүй"));
    });

    it("userId байхгүй үед алдаа өгөх ёстой", async () => {
      const mockInput = {
        id: "task123",
        taskName: "Updated Task",
        description: "Test description",
        priority: 1,
        tags: ["test"],
        userId: "",
      };

      const mockTask = {
        _id: "task123",
        taskName: "Old Task",
        description: "Old description",
        priority: 1,
        tags: ["old"],
        userId: "user123",
      };

      (AddTaskModel.findById as jest.Mock).mockResolvedValue(mockTask);

      await expect(
        updateTaskFunction(null, { input: mockInput })
      ).rejects.toThrow(
        new GraphQLError("Unauthorized: Та энэ task-ийн эзэн биш байна")
      );
    });
  });
});
