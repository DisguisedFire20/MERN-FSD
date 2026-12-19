const Request = require('../model/requestSchema');

const safePopulate = [
  { path: 'user', select: 'name email role' },
  { path: 'reviewedBy', select: 'name email' },
];

const visible = { isDeleted: { $ne: true } };
const getMine = (userId) => Request.find({ ...visible, user: userId }).sort({ createdAt: -1 });
const getAll = () => Request.find({ ...visible, status: { $ne: 'DRAFT' } }).populate(safePopulate).sort({ createdAt: -1 });
const getById = (id, populate = true) => {
  const query = Request.findOne({ _id: id, ...visible });
  if (populate) query.populate(safePopulate);
  return query;
};

module.exports = { getMine, getAll, getById };
