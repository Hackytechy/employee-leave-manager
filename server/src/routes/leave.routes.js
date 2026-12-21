const express = require('express');
const { authMiddleware } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { applyLeaveSchema, myLeavesQuerySchema, cancelLeaveSchema } = require('../validation/leave.schema');
const { apply, myLeaves, cancel } = require('../controllers/leave.controller');

const router = express.Router();

router.use(authMiddleware);

router.post('/', validate(applyLeaveSchema), apply);
router.get('/me', validate(myLeavesQuerySchema), myLeaves);
router.patch('/:id/cancel', validate(cancelLeaveSchema), cancel);

module.exports = router;
