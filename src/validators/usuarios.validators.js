import Joi from 'joi'

export const esquemaEliminarUsuario = Joi.object({
  email: Joi.string().trim().email({ tlds: { allow: false } }).required().messages({
    'string.empty': 'Ingresá el correo de la cuenta.',
    'string.email': 'Ingresá un correo válido.',
    'any.required': 'El correo es obligatorio.',
  }),
})
