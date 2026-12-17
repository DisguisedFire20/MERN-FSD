const assert = require("node:assert/strict");
const { test } = require("node:test");
const mongoose = require("mongoose");

mongoose.set("bufferCommands", false);

const requestService = require("../service/requestServices");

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

test("request lookup rejects malformed identifiers", async () => {
  await assertBadRequest(requestService.getRequestById("bad-id"));
});
