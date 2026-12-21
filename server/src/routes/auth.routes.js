const express = require('express');
const { validate } = require('../middleware/validate.middleware');
const { loginSchema } = require('../validation/auth.schema');
const { login } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/login', validate(loginSchema), login);

module.exports = router;
