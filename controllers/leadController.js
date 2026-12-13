import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as leadService from "../services/leadService.js";

export const submitPublicEnquiry = asyncHandler(async (req, res) => {
  const lead = await leadService.createPublicEnquiry(req.body);
  res.status(201).json(new ApiResponse(201, "Enquiry submitted successfully", { lead }));
});

export const listLeads = asyncHandler(async (req, res) => {
  const { leads, meta } = await leadService.listLeads(req.query);
  res.status(200).json(new ApiResponse(200, "Leads fetched", { leads }, meta));
});

export const getLead = asyncHandler(async (req, res) => {
  const lead = await leadService.getLeadById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Lead details fetched", { lead }));
});

export const createLead = asyncHandler(async (req, res) => {
  const lead = await leadService.createLead(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Lead created successfully", { lead }));
});

export const updateLead = asyncHandler(async (req, res) => {
  const lead = await leadService.updateLead(req.params.id, req.body, req.user);
  res.status(200).json(new ApiResponse(200, "Lead updated successfully", { lead }));
});

export const addNote = asyncHandler(async (req, res) => {
  const lead = await leadService.addLeadNote(req.params.id, req.body.text, req.user);
  res.status(201).json(new ApiResponse(201, "Note added", { lead }));
});

export const deleteLead = asyncHandler(async (req, res) => {
  await leadService.deleteLead(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, "Lead deleted successfully"));
});

export const convertLead = asyncHandler(async (req, res) => {
  const result = await leadService.convertLeadToClient(req.params.id, req.body, req.user);
  res.status(200).json(new ApiResponse(200, "Lead converted successfully", result));
});
