import test from "node:test";
import assert from "node:assert/strict";
import { signAccessToken, verifyAccessToken } from "../utils/token.js";
import { parsePagination, buildPaginationMeta, escapeRegex } from "../utils/pagination.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";
import { publicEnquirySchema, convertLeadSchema } from "../validators/crmValidator.js";
import { updateProfileSchema } from "../validators/authValidator.js";

test("JWT token signs and verifies role and clientId claims accurately", () => {
  const mockUser = {
    _id: "65a1b2c3d4e5f6a7b8c9d0e1",
    role: "client",
    clientId: "65a1b2c3d4e5f6a7b8c9d0e2",
  };
  const token = signAccessToken(mockUser);
  const decoded = verifyAccessToken(token);

  assert.equal(decoded.sub, mockUser._id);
  assert.equal(decoded.role, "client");
  assert.equal(decoded.clientId, mockUser.clientId);
});

test("Pagination clamps excessive limits and escapes regex characters safely", () => {
  const { page, limit, skip } = parsePagination({ page: "2", limit: "99999" }, { limit: 10, maxLimit: 50 });
  assert.equal(page, 2);
  assert.equal(limit, 50);
  assert.equal(skip, 50);

  const meta = buildPaginationMeta(120, 2, 50);
  assert.equal(meta.totalPages, 3);
  assert.equal(meta.hasNextPage, true);
  assert.equal(meta.hasPrevPage, true);

  assert.equal(escapeRegex("a+b*(c)?"), "a\\+b\\*\\(c\\)\\?");
});

test("RBAC authorizeRoles permits allowed roles and rejects unauthorized roles with 403", () => {
  const guard = authorizeRoles("admin", "manager");

  // Allowed case
  let nextErr = null;
  guard({ user: { role: "manager" } }, {}, (err) => { nextErr = err || null; });
  assert.equal(nextErr, null);

  // Denied case
  let deniedErr = null;
  guard({ user: { role: "client" } }, {}, (err) => { deniedErr = err; });
  assert.ok(deniedErr);
  assert.equal(deniedErr.statusCode, 403);
});

test("Validators strip unauthorized fields (mass-assignment protection)", () => {
  const parsedProfile = updateProfileSchema.parse({
    name: "Valid Name",
    role: "admin", // Must be stripped!
    status: "Active",
  });
  assert.equal(parsedProfile.name, "Valid Name");
  assert.equal("role" in parsedProfile, false);
  assert.equal("status" in parsedProfile, false);

  const validEnquiry = publicEnquirySchema.safeParse({
    name: "Jane Founder",
    company: "StartupCo",
    email: "JANE@STARTUPCO.IO",
    phone: "+1 555-0192",
    requiredService: "SaaS MVP",
    budget: "25000",
    message: "We need a full-stack customer portal delivered in Q1.",
  });
  assert.equal(validEnquiry.success, true);
  assert.equal(validEnquiry.data.email, "jane@startupco.io");
  assert.equal(validEnquiry.data.budget, 25000);

  const validConvert = convertLeadSchema.parse({ industry: "FinTech", createProject: true });
  assert.equal(validConvert.createProject, true);
});
