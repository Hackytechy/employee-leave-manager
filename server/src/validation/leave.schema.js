const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const applyLeaveSchema = z.object({
  body: z.object({
    leaveType: z.enum(['casual', 'sick', 'earned']),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    reason: z.string().min(1),
  }),
});

const myLeavesQuerySchema = z.object({
  query: z.object({
    status: z.enum(['Pending', 'Approved', 'Rejected', 'Cancelled']).optional(),
  }),
});

const cancelLeaveSchema = z.object({
  params: z.object({ id: objectId }),
});

const teamQuerySchema = z.object({
  query: z.object({
    status: z.enum(['Pending', 'Approved', 'Rejected', 'Cancelled']).optional(),
  }),
});

const decideLeaveSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    decision: z.enum(['Approved', 'Rejected']),
    comment: z.string().min(1).optional(),
  }),
});

module.exports = {
  applyLeaveSchema,
  myLeavesQuerySchema,
  cancelLeaveSchema,
  teamQuerySchema,
  decideLeaveSchema,
};
