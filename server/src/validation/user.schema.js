const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['employee', 'manager', 'admin']),
    manager: objectId.optional(),
  }),
});

const listUsersQuerySchema = z.object({
  query: z.object({
    role: z.enum(['employee', 'manager', 'admin']).optional(),
    manager: objectId.optional(),
  }),
});

const updateUserSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    role: z.enum(['employee', 'manager', 'admin']).optional(),
    manager: objectId.nullable().optional(),
  }),
});

module.exports = { createUserSchema, listUsersQuerySchema, updateUserSchema };
