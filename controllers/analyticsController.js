import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as analyticsService from "../services/analyticsService.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const overview = await analyticsService.getDashboardOverview(req.user);
  res.status(200).json(new ApiResponse(200, "Dashboard overview loaded", overview));
});

export const getReports = asyncHandler(async (req, res) => {
  const report = await analyticsService.getReportsData(req.query);
  res.status(200).json(new ApiResponse(200, "Reports data loaded", report));
});
