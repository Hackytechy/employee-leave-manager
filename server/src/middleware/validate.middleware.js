const { ApiError } = require('../utils/ApiError');

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      // Drop the leading body/params/query segment so messages read as
      // the field the client actually sent, e.g. "manager: Invalid id".
      const details = result.error.issues.map((issue) => {
        const field = issue.path.length > 1 ? issue.path.slice(1).join('.') : issue.path.join('.');
        return `${field}: ${issue.message}`;
      });
      return next(new ApiError(400, 'Validation failed', details));
    }

    req.validated = result.data;
    return next();
  };
}

module.exports = { validate };
