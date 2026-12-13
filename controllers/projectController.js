import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as projectService from "../services/projectService.js";

export const listProjects = asyncHandler(async (req, res) => {
  const { projects, meta } = await projectService.listProjects(req.query, req.user);
  res.status(200).json(new ApiResponse(200, "Projects fetched", { projects }, meta));
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, "Project details fetched", { project }));
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Project created successfully", { project }));
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body, req.user);
  res.status(200).json(new ApiResponse(200, "Project updated successfully", { project }));
});

export const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, "Project deleted successfully"));
});

export const createMilestone = asyncHandler(async (req, res) => {
  const result = await projectService.createMilestone(req.params.id, req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Milestone created", result));
});

export const updateMilestone = asyncHandler(async (req, res) => {
  const result = await projectService.updateMilestone(
    req.params.id,
    req.params.milestoneId,
    req.body,
    req.user
  );
  res.status(200).json(new ApiResponse(200, "Milestone updated", result));
});

export const deleteMilestone = asyncHandler(async (req, res) => {
  const result = await projectService.deleteMilestone(
    req.params.id,
    req.params.milestoneId,
    req.user
  );
  res.status(200).json(new ApiResponse(200, "Milestone deleted", result));
});
