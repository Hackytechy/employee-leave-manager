const { LeaveRequest } = require('../models/LeaveRequest');
const { applyForLeave, cancelLeave, decideLeave } = require('../services/leave.service');
const { asyncHandler } = require('../utils/asyncHandler');

const apply = asyncHandler(async (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.validated.body;
  const leaveRequest = await applyForLeave({
    employeeId: req.user.id,
    leaveType,
    startDate,
    endDate,
    reason,
  });
  res.status(201).json({ leaveRequest });
});

const myLeaves = asyncHandler(async (req, res) => {
  const { status } = req.validated.query;
  const filter = { employee: req.user.id, ...(status ? { status } : {}) };
  const leaveRequests = await LeaveRequest.find(filter).sort({ createdAt: -1 });
  res.json({ leaveRequests });
});

const cancel = asyncHandler(async (req, res) => {
  const leaveRequest = await cancelLeave({
    requestId: req.validated.params.id,
    requesterId: req.user.id,
  });
  res.json({ leaveRequest });
});

const teamLeaves = asyncHandler(async (req, res) => {
  const { status } = req.validated.query;
  const filter = { manager: req.user.id, ...(status ? { status } : {}) };
  const leaveRequests = await LeaveRequest.find(filter)
    .populate('employee', 'name email')
    .sort({ createdAt: -1 });
  res.json({ leaveRequests });
});

const decide = asyncHandler(async (req, res) => {
  const { decision, comment } = req.validated.body;
  const leaveRequest = await decideLeave({
    requestId: req.validated.params.id,
    deciderId: req.user.id,
    deciderRole: req.user.role,
    decision,
    comment,
  });
  res.json({ leaveRequest });
});

module.exports = { apply, myLeaves, cancel, teamLeaves, decide };
