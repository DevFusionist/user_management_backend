import { validationResult, param } from 'express-validator';

export const validateIdParam = [
  param('id').isMongoId().withMessage('Invalid id param')
];

export function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}
