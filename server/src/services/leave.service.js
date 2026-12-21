const { User } = require('../models/User');
const { LeaveRequest } = require('../models/LeaveRequest');
const { ApiError } = require('../utils/ApiError');
const { countBusinessDays, toMidnight } = require('../utils/dateUtils');

async function applyForLeave({ employeeId, leaveType, startDate, endDate, reason }) {
  const employee = await User.findById(employeeId);
  if (!employee) {
    throw new ApiError(404, 'Employee not found');
  }
  if (!employee.manager) {
    throw new ApiError(422, 'You have no manager assigned — contact an admin');
  }

  const today = toMidnight(new Date());
  const start = toMidnight(startDate);
  const end = toMidnight(endDate);

  if (start < today) {
    throw new ApiError(422, 'Start date cannot be in the past');
  }
  if (end < start) {
    throw new ApiError(422, 'End date cannot be before start date');
  }

  const days = countBusinessDays(start, end);
  if (days === 0) {
    throw new ApiError(422, 'The selected range has no working days');
  }

  const overlapping = await LeaveRequest.findOne({
    employee: employeeId,
    status: { $in: ['Pending', 'Approved'] },
    startDate: { $lte: end },
    endDate: { $gte: start },
  });
  if (overlapping) {
    throw new ApiError(409, 'This request overlaps with an existing leave request');
  }

  const remaining = employee.leaveBalances[leaveType];
  if (days > remaining) {
    throw new ApiError(422, `Insufficient ${leaveType} balance: ${remaining} day(s) remaining`);
  }

  const leaveRequest = await LeaveRequest.create({
    employee: employee._id,
    manager: employee.manager,
    leaveType,
    startDate: start,
    endDate: end,
    days,
    reason,
    status: 'Pending',
  });

  return leaveRequest;
}

async function cancelLeave({ requestId, requesterId }) {
  const leaveRequest = await LeaveRequest.findById(requestId);
  if (!leaveRequest) {
    throw new ApiError(404, 'Leave request not found');
  }
  if (String(leaveRequest.employee) !== String(requesterId)) {
    throw new ApiError(403, 'You can only cancel your own leave requests');
  }

  if (leaveRequest.status === 'Pending') {
    leaveRequest.status = 'Cancelled';
    await leaveRequest.save();
    return leaveRequest;
  }

  if (leaveRequest.status === 'Approved') {
    const today = toMidnight(new Date());
    const start = toMidnight(leaveRequest.startDate);
    if (today >= start) {
      throw new ApiError(422, 'An approved request can only be cancelled before it starts');
    }

    const employee = await User.findById(leaveRequest.employee);
    employee.leaveBalances[leaveRequest.leaveType] += leaveRequest.days;
    await employee.save();

    leaveRequest.status = 'Cancelled';
    await leaveRequest.save();
    return leaveRequest;
  }

  throw new ApiError(409, 'This leave request cannot be cancelled from its current status');
}

async function decideLeave({ requestId, deciderId, deciderRole, decision, comment }) {
  const leaveRequest = await LeaveRequest.findById(requestId);
  if (!leaveRequest) {
    throw new ApiError(404, 'Leave request not found');
  }

  const isOwningManager = String(leaveRequest.manager) === String(deciderId);
  if (!isOwningManager && deciderRole !== 'admin') {
    throw new ApiError(403, 'You are not the manager for this employee');
  }

  if (leaveRequest.status !== 'Pending') {
    throw new ApiError(409, 'Only a pending request can be approved or rejected');
  }

  if (decision === 'Rejected' && !comment) {
    throw new ApiError(422, 'A comment is required when rejecting a request');
  }

  if (decision === 'Approved') {
    const employee = await User.findById(leaveRequest.employee);
    const remaining = employee.leaveBalances[leaveRequest.leaveType];
    if (leaveRequest.days > remaining) {
      throw new ApiError(422, `Insufficient ${leaveRequest.leaveType} balance: ${remaining} day(s) remaining`);
    }
    employee.leaveBalances[leaveRequest.leaveType] -= leaveRequest.days;
    await employee.save();
  }

  leaveRequest.status = decision;
  leaveRequest.managerComment = comment || null;
  leaveRequest.decidedBy = deciderId;
  leaveRequest.decidedAt = new Date();
  await leaveRequest.save();

  return leaveRequest;
}

module.exports = { applyForLeave, cancelLeave, decideLeave };
