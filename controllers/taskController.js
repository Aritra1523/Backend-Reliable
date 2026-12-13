import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as taskService from "../services/taskService.js";

export const listTasks = asyncHandler(async (req, res) => {
  const { tasks, meta } = await taskService.listTasks(req.query, req.user);
  res.status(200).json(new ApiResponse(200, "Tasks fetched", { tasks }, meta));
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Task created successfully", { task }));
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body, req.user);
  res.status(200).json(new ApiResponse(200, "Task updated successfully", { task }));
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTaskStatus(req.params.id, req.body.status, req.user);
  res.status(200).json(new ApiResponse(200, "Task status updated", { task }));
});

export const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, "Task deleted successfully"));
});

export const listComments = asyncHandler(async (req, res) => {
  const comments = await taskService.listTaskComments(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, "Comments fetched", { comments }));
});

export const addComment = asyncHandler(async (req, res) => {
  const comment = await taskService.addTaskComment(req.params.id, req.body.content, req.user);
  res.status(201).json(new ApiResponse(201, "Work update posted", { comment }));
});
