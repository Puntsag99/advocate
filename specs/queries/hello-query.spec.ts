import {
  getAllTasks,
  getFinishedTasksLists,
} from "@/graphql/resolvers/queries/hello-query";
import { AddTaskModel } from "@/model";
import { GraphQLError } from "graphql";

const getAllTasksFunction = getAllTasks as any;
const getFinishedTasksListsFunction = getFinishedTasksLists as any;

jest.mock("@/model", () => ({
  AddTaskModel: {
    find: jest.fn(),
    exists: jest.fn(),
  },
}));

describe("Query resolvers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAllTasks", () => {
    it("бүх task-үүдийг амжилттай авах ёстой", async () => {
      const mockTasks = [
        {
          _id: "task1",
          taskName: "Task 1",
          description: "Description 1",
          priority: 1,
          tags: ["tag1"],
          isDone: false,
          userId: "user1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: "task2",
          taskName: "Task 2",
          description: "Description 2",
          priority: 2,
          tags: ["tag2"],
          isDone: true,
          userId: "user2",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      (AddTaskModel.find as jest.Mock).mockResolvedValue(mockTasks);

      const result = await getAllTasksFunction();

      expect(result).toEqual(mockTasks);
      expect(AddTaskModel.find).toHaveBeenCalledWith();
    });

    it("хоосон жагсаалт буцаах ёстой", async () => {
      (AddTaskModel.find as jest.Mock).mockResolvedValue([]);

      const result = await getAllTasksFunction();

      expect(result).toEqual([]);
      expect(AddTaskModel.find).toHaveBeenCalledWith();
    });

    it("database алдаа гарвал алдаа өгөх ёстой", async () => {
      (AddTaskModel.find as jest.Mock).mockRejectedValue(
        new Error("Database connection error")
      );

      await expect(getAllTasksFunction()).rejects.toThrow(
        "Database connection error"
      );
    });
  });

  describe("getFinishedTasksLists", () => {
    it("хэрэглэгчийн дууссан task-үүдийг амжилттай авах ёстой", async () => {
      const userId = "user123";
      const mockFinishedTasks = [
        {
          _id: "task1",
          taskName: "Finished Task 1",
          description: "Description 1",
          priority: 1,
          tags: ["tag1"],
          isDone: true,
          userId: "user123",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: "task2",
          taskName: "Finished Task 2",
          description: "Description 2",
          priority: 2,
          tags: ["tag2"],
          isDone: true,
          userId: "user123",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      (AddTaskModel.exists as jest.Mock).mockResolvedValue({ _id: "exists" });
      (AddTaskModel.find as jest.Mock).mockResolvedValue(mockFinishedTasks);

      const result = await getFinishedTasksListsFunction(null, { userId });

      expect(result).toEqual(mockFinishedTasks);
      expect(AddTaskModel.exists).toHaveBeenCalledWith({ userId });
      expect(AddTaskModel.find).toHaveBeenCalledWith({ userId, isDone: true });
    });

    it("хэрэглэгч олдохгүй үед алдаа өгөх ёстой", async () => {
      const userId = "nonexistent";

      (AddTaskModel.exists as jest.Mock).mockResolvedValue(null);

      await expect(
        getFinishedTasksListsFunction(null, { userId })
      ).rejects.toThrow(new GraphQLError("User not found"));
    });

    it("хэрэглэгч олдохгүй үед алдаа өгөх ёстой (false утга)", async () => {
      const userId = "nonexistent";

      (AddTaskModel.exists as jest.Mock).mockResolvedValue(false);

      await expect(
        getFinishedTasksListsFunction(null, { userId })
      ).rejects.toThrow(new GraphQLError("User not found"));
    });

    it("хэрэглэгч олдохгүй үед алдаа өгөх ёстой (undefined утга)", async () => {
      const userId = "nonexistent";

      (AddTaskModel.exists as jest.Mock).mockResolvedValue(undefined);

      await expect(
        getFinishedTasksListsFunction(null, { userId })
      ).rejects.toThrow(new GraphQLError("User not found"));
    });

    it("хэрэглэгчийн дууссан task байхгүй үед хоосон жагсаалт буцаах ёстой", async () => {
      const userId = "user123";

      (AddTaskModel.exists as jest.Mock).mockResolvedValue({ _id: "exists" });
      (AddTaskModel.find as jest.Mock).mockResolvedValue([]);

      const result = await getFinishedTasksListsFunction(null, { userId });

      expect(result).toEqual([]);
      expect(AddTaskModel.exists).toHaveBeenCalledWith({ userId });
      expect(AddTaskModel.find).toHaveBeenCalledWith({ userId, isDone: true });
    });

    it("database алдаа гарвал алдаа өгөх ёстой (exists)", async () => {
      const userId = "user123";

      (AddTaskModel.exists as jest.Mock).mockRejectedValue(
        new Error("Database connection error")
      );

      await expect(
        getFinishedTasksListsFunction(null, { userId })
      ).rejects.toThrow("Database connection error");
    });

    it("database алдаа гарвал алдаа өгөх ёстой (find)", async () => {
      const userId = "user123";

      (AddTaskModel.exists as jest.Mock).mockResolvedValue({ _id: "exists" });
      (AddTaskModel.find as jest.Mock).mockRejectedValue(
        new Error("Database query error")
      );

      await expect(
        getFinishedTasksListsFunction(null, { userId })
      ).rejects.toThrow("Database query error");
    });

    it("хоосон userId үед алдаа өгөх ёстой", async () => {
      const userId = "";

      (AddTaskModel.exists as jest.Mock).mockResolvedValue(null);

      await expect(
        getFinishedTasksListsFunction(null, { userId })
      ).rejects.toThrow(new GraphQLError("User not found"));
    });

    it("undefined userId үед алдаа өгөх ёстой", async () => {
      const userId = undefined;

      (AddTaskModel.exists as jest.Mock).mockResolvedValue(null);

      await expect(
        getFinishedTasksListsFunction(null, { userId })
      ).rejects.toThrow(new GraphQLError("User not found"));
    });
  });

  describe("хязгаарын тохиолдолууд", () => {
    it("маш олон task-тай үед амжилттай ажиллах ёстой", async () => {
      const mockManyTasks = Array.from({ length: 1000 }, (_, i) => ({
        _id: `task${i}`,
        taskName: `Task ${i}`,
        description: `Description ${i}`,
        priority: i % 5,
        tags: [`tag${i}`],
        isDone: i % 2 === 0,
        userId: "user123",
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      (AddTaskModel.find as jest.Mock).mockResolvedValue(mockManyTasks);

      const result = await getAllTasksFunction();

      expect(result).toHaveLength(1000);
      expect(result[0]._id).toBe("task0");
      expect(result[999]._id).toBe("task999");
    });

    it("маш олон дууссан task-тай үед амжилттай ажиллах ёстой", async () => {
      const userId = "user123";
      const mockManyFinishedTasks = Array.from({ length: 500 }, (_, i) => ({
        _id: `finished${i}`,
        taskName: `Finished Task ${i}`,
        description: `Description ${i}`,
        priority: i % 5,
        tags: [`tag${i}`],
        isDone: true,
        userId: "user123",
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      (AddTaskModel.exists as jest.Mock).mockResolvedValue({ _id: "exists" });
      (AddTaskModel.find as jest.Mock).mockResolvedValue(mockManyFinishedTasks);

      const result = await getFinishedTasksListsFunction(null, { userId });

      expect(result).toHaveLength(500);
      expect(result.every((task: any) => task.isDone)).toBe(true);
      expect(result.every((task: any) => task.userId === userId)).toBe(true);
    });
  });
});
