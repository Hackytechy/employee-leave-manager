const express = require('express');
const { authMiddleware } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createUserSchema, listUsersQuerySchema, updateUserSchema } = require('../validation/user.schema');
const { createUser, listUsers, me, updateUser } = require('../controllers/user.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/me', me);
router.post('/', requireRole('admin'), validate(createUserSchema), createUser);
router.get('/', requireRole('admin'), validate(listUsersQuerySchema), listUsers);
router.patch('/:id', requireRole('admin'), validate(updateUserSchema), updateUser);

module.exports = router;
