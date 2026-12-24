const assert = require("node:assert/strict");
const { test } = require("node:test");
const mongoose = require("mongoose");

mongoose.set("bufferCommands", false);

const requestService = require("../service/requestServices");
const Request = require("../model/Request");
const userController = require("../controller/userController");
const userService = require("../service/userServices");

const userId = "507f1f77bcf86cd799439011";
const requestId = "507f1f77bcf86cd799439012";
const validRequest = {
  loanType: "HOME",
  amount: 10000,
  tenureMonths: 6,
  purpose: "A valid loan purpose",
};

const assertBadRequest = (promise) =>
  assert.rejects(promise, (error) => error.statusCode === 400);

test("create rejects invalid loan request values", async () => {
  const invalidRequests = [
    { ...validRequest, loanType: "CAR" },
    { ...validRequest, amount: 5000 },
    { ...validRequest, amount: 20000000 },
    { ...validRequest, tenureMonths: 5 },
    { ...validRequest, tenureMonths: 361 },
    { ...validRequest, tenureMonths: 12.5 },
    { ...validRequest, purpose: "short" },
  ];

  for (const invalidRequest of invalidRequests) {
    await assertBadRequest(
      requestService.createRequest(userId, invalidRequest)
    );
  }
});

test("create requires every loan request field", async () => {
  const { purpose, ...incompleteRequest } = validRequest;

  await assertBadRequest(
    requestService.createRequest(userId, incompleteRequest)
  );
});

test("create ignores client-supplied owner and review fields", async () => {
  const originalCreate = Request.create;
  let created;
  Request.create = async (document) => {
    created = document;
    return document;
  };

  try {
    await requestService.createRequest(userId, {
      ...validRequest,
      user: "507f1f77bcf86cd799439099",
      status: "APPROVED",
      reviewedBy: "507f1f77bcf86cd799439098",
    });
  } finally {
    Request.create = originalCreate;
  }

  assert.deepEqual(created, {
    user: userId,
    ...validRequest,
    status: "PENDING",
  });
});

test("update rejects empty, protected, and invalid fields", async () => {
  const invalidUpdates = [
    {},
    { status: "APPROVED" },
    { user: userId },
    { amount: 5000 },
  ];

  for (const update of invalidUpdates) {
    await assertBadRequest(
      requestService.updateRequest(requestId, userId, update)
    );
  }
});

test("editing another user's request is forbidden", async () => {
  const originalFindById = Request.findById;
  Request.findById = async () => ({
    user: { toString: () => "507f1f77bcf86cd799439099" },
  });

  try {
    await assert.rejects(
      requestService.updateRequest(requestId, userId, { amount: 20000 }),
      (error) => error.statusCode === 403
    );
  } finally {
    Request.findById = originalFindById;
  }
});

test("delete response includes the deleted request count", async () => {
  const originalDeleteUser = userService.deleteUser;
  let responseBody;
  const response = {
    statusCode: undefined,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };
  userService.deleteUser = async () => ({
    deletedUser: {
      _id: "507f1f77bcf86cd799439099",
      name: "User A",
      email: "user-a@example.com",
    },
    deletedRequestCount: 2,
    deletedRequests: 2,
  });

  try {
    await userController.deleteUser(
      { params: { id: "507f1f77bcf86cd799439099" } },
      response,
      (error) => {
        throw error;
      }
    );
  } finally {
    userService.deleteUser = originalDeleteUser;
  }

  assert.equal(response.statusCode, 200);
  assert.equal(responseBody.deletedRequests, 2);
});

test("request lookup rejects malformed identifiers", async () => {
  await assertBadRequest(requestService.getRequestById("bad-id"));
});
