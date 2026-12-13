import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as clientService from "../services/clientService.js";

export const listClients = asyncHandler(async (req, res) => {
  const { clients, meta } = await clientService.listClients(req.query);
  res.status(200).json(new ApiResponse(200, "Clients fetched", { clients }, meta));
});

export const getClient = asyncHandler(async (req, res) => {
  const client = await clientService.getClientById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Client details fetched", { client }));
});

export const createClient = asyncHandler(async (req, res) => {
  const client = await clientService.createClient(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Client created successfully", { client }));
});

export const updateClient = asyncHandler(async (req, res) => {
  const client = await clientService.updateClient(req.params.id, req.body, req.user);
  res.status(200).json(new ApiResponse(200, "Client updated successfully", { client }));
});

export const deleteClient = asyncHandler(async (req, res) => {
  await clientService.deleteClient(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, "Client deleted successfully"));
});
