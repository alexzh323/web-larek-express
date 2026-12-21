import { celebrate, Joi, Segments } from 'celebrate';

const productSchema = Joi.object({
  title: Joi.string().min(2).max(30).required(),
  image: Joi.object().keys({
    fileName: Joi.string().required(),
    originalName: Joi.string().required()
  }).required(),
  category: Joi.string().required(),
  description: Joi.string().optional(),
  price: Joi.number().allow(null).optional()
});

const orderSchema = Joi.object({
  payment: Joi.string().valid('card', 'online').required(),
  email: Joi.string().email().required(),
  phone: Joi.string().required(),
  address: Joi.string().required(),
  total: Joi.number().required(),
  items: Joi.array().items(Joi.string().hex().length(24)).min(1).required()
})

export const validateProductBody = celebrate({
  [Segments.BODY]: productSchema
})
export const validateOrderBody = celebrate({
  [Segments.BODY]: orderSchema
})