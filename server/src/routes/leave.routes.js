const express = require('express');
const { authMiddleware } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  applyLeaveSchema,
  myLeavesQuerySchema,
  cancelLeaveSchema,
  teamQuerySchema,
  decideLeaveSchema,
} = require('../validation/leave.schema');
const { apply, myLeaves, cancel, teamLeaves, decide } = require('../controllers/leave.controller');

const router = express.Router();

router.use(authMiddleware);

router.post('/', validate(applyLeaveSchema), apply);
router.get('/me', validate(myLeavesQuerySchema), myLeaves);
router.patch('/:id/cancel', validate(cancelLeaveSchema), cancel);
router.get('/team', requireRole('manager', 'admin'), validate(teamQuerySchema), teamLeaves);
router.patch('/:id/decision', requireRole('manager', 'admin'), validate(decideLeaveSchema), decide);

module.exports = router;
