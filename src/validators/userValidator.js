import Joi from 'joi';

export const userCreateSchema = Joi.object({
  name: Joi.string().trim().max(100).required(),
  email: Joi.string().trim().lowercase().email().required(),
  phone: Joi.string().trim().pattern(/^[0-9]{7,15}$/).required(),
  addr: Joi.string().trim().max(300).allow('', null)
});

export const userUpdateSchema = Joi.object({
  name: Joi.string().trim().max(100),
  email: Joi.string().trim().lowercase().email(),
  phone: Joi.string().trim().pattern(/^[0-9]{7,15}$/),
  addr: Joi.string().trim().max(300),
  verified: Joi.boolean()
}).min(1);
