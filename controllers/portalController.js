import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as portalService from "../services/portalService.js";

export const getPortalOverview = asyncHandler(async (req, res) => {
  const data = await portalService.getClientPortalOverview(req.user);
  res.status(200).json(new ApiResponse(200, "Client portal data loaded", data));
});

export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await portalService.submitClientTicket(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Submission sent to your delivery team", { ticket }));
});
