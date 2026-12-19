const mongoose = require('mongoose');
const requestService = require('../service/requestServices');

const editableFields = ['loanType', 'amount', 'tenureMonths', 'purpose'];
const ownerError = 'Access denied: only the owner can edit, submit, cancel or discard this request';
const fail = (statusCode, message) => Object.assign(new Error(message), { statusCode });
const validateId = (id) => { if (!mongoose.isValidObjectId(id)) throw fail(400, 'Invalid request id'); };

async function listMine(req, res, next) {
  try {
    const data = await requestService.getMine(req.user._id);
    return res.json({ success: true, message: 'Requests fetched successfully', count: data.length, data });
  } catch (error) { return next(error); }
}

async function listAll(req, res, next) {
  try {
    const data = await requestService.getAll();
    return res.json({ success: true, message: 'Requests fetched successfully', count: data.length, data });
  } catch (error) { return next(error); }
}

async function getOne(req, res, next) {
  try {
    validateId(req.params.id);
    const data = await requestService.getById(req.params.id);
    if (!data || (req.user.role === 'ADMIN' && data.status === 'DRAFT')) throw fail(404, 'Request not found');
    if (req.user.role !== 'ADMIN' && String(data.user?._id || data.user) !== String(req.user._id)) {
      throw fail(403, 'Access denied: you can only access your own requests');
    }
    return res.json({ success: true, message: 'Request fetched successfully', data });
  } catch (error) { return next(error); }
}

async function loadRequest(req, user, { requireOwner = true } = {}) {
  validateId(req.params.id);
  const request = await requestService.getById(req.params.id, false);
  if (!request) throw fail(404, 'Request not found');
  if (requireOwner && String(request.user) !== String(user._id)) throw fail(403, ownerError);
  return request;
}

async function createDraft(req, res, next) {
  try {
    const Request = require('../model/requestSchema');
    const data = await Request.create({
      user: req.user._id,
      loanType: req.body?.loanType,
      amount: req.body?.amount,
      tenureMonths: req.body?.tenureMonths,
      purpose: req.body?.purpose,
      status: 'DRAFT',
    });
    return res.status(201).json({ success: true, message: 'Draft created successfully', data });
  } catch (error) { return next(error); }
}

async function updateDraft(req, res, next) {
  try {
    const request = await loadRequest(req, req.user);
    if (request.status !== 'DRAFT') throw fail(409, 'Only DRAFT requests can be edited');
    const changes = req.body || {};
    if (!Object.keys(changes).length) throw fail(400, 'No fields provided to update');
    if (Object.keys(changes).some((key) => !editableFields.includes(key))) {
      throw fail(400, 'Only loanType, amount, tenureMonths and purpose can be edited');
    }
    Object.assign(request, changes);
    const data = await request.save();
    return res.json({ success: true, message: 'Draft updated successfully', data });
  } catch (error) { return next(error); }
}

async function submitDraft(req, res, next) {
  try {
    const request = await loadRequest(req, req.user);
    if (request.status !== 'DRAFT') throw fail(409, 'Only DRAFT requests can be submitted');
    request.status = 'PENDING';
    request.submittedAt = new Date();
    const data = await request.save();
    return res.json({ success: true, message: 'Request submitted successfully', data });
  } catch (error) { return next(error); }
}

async function discardDraft(req, res, next) {
  try {
    const request = await loadRequest(req, req.user);
    if (request.status !== 'DRAFT') throw fail(409, 'Only DRAFT requests can be discarded');
    request.isDeleted = true;
    request.deletedAt = new Date();
    await request.save();
    return res.json({ success: true, message: 'Draft discarded successfully', data: { _id: request._id, isDeleted: true } });
  } catch (error) { return next(error); }
}

async function cancelPending(req, res, next) {
  try {
    const request = await loadRequest(req, req.user);
    if (request.status !== 'PENDING') throw fail(409, 'Only PENDING requests can be cancelled');
    request.status = 'CANCELLED';
    const data = await request.save();
    return res.json({ success: true, message: 'Request cancelled successfully', data });
  } catch (error) { return next(error); }
}

async function decidePending(req, res, next) {
  try {
    const request = await loadRequest(req, req.user, { requireOwner: false });
    if (request.status !== 'PENDING') throw fail(409, 'Only PENDING requests can be approved or rejected');
    const { status, remarks } = req.body || {};
    if (!['APPROVED', 'REJECTED'].includes(status)) throw fail(400, 'Status must be APPROVED or REJECTED');
    if (status === 'REJECTED' && !String(remarks || '').trim()) throw fail(400, 'Remarks are required when rejecting a request');
    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    if (remarks !== undefined && String(remarks).trim()) request.remarks = String(remarks).trim();
    else request.set('remarks', undefined);
    const data = await request.save();
    return res.json({ success: true, message: status === 'APPROVED' ? 'Request approved successfully' : 'Request rejected successfully', data });
  } catch (error) { return next(error); }
}

module.exports = { listMine, listAll, getOne, createDraft, updateDraft, submitDraft, discardDraft, cancelPending, decidePending };
