import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as teamService from "../services/teamService.js";

export const listTeam = asyncHandler(async (req, res) => {
  const members = await teamService.listTeamMembers(req.query);
  res.status(200).json(new ApiResponse(200, "Team members fetched", { members }));
});

export const createMember = asyncHandler(async (req, res) => {
  const member = await teamService.createTeamMember(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Employee added successfully", { member }));
});

export const updateMember = asyncHandler(async (req, res) => {
  const member = await teamService.updateTeamMember(req.params.id, req.body, req.user);
  res.status(200).json(new ApiResponse(200, "Employee updated successfully", { member }));
});

export const toggleStatus = asyncHandler(async (req, res) => {
  const member = await teamService.toggleTeamMemberStatus(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, `Account is now ${member.status}`, { member }));
});
