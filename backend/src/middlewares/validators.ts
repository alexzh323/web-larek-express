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

const userSchema = Joi.object({
  name: Joi.string().min(2).max(30).optional(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
})

const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
})

export const validateUserBody = celebrate({
  [Segments.BODY]: userSchema
})

export const validateAuthentication = celebrate({
  [Segments.BODY]: userLoginSchema
})

const productUpdateSchema = Joi.object({
  title: Joi.string().min(2).max(30).optional(),
  image: Joi.object().keys({
    fileName: Joi.string().optional(),
    originalName: Joi.string().optional()
  }).optional(),
  category: Joi.string().optional(),
  description: Joi.string().optional(),
  price: Joi.number().allow(null).optional()
});

export const validateProductUpdateBody  = celebrate({
  [Segments.BODY]: productUpdateSchema
})

const idSchema = Joi.object({
  productId: Joi.string().hex().length(24).required(),
})

export const validateObjId = celebrate({
  [Segments.PARAMS]: idSchema
})

