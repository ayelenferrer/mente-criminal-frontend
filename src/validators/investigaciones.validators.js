import Joi from 'joi'

export const esquemaAlta = Joi.object({
  caso: Joi.string().hex().length(24).required().messages({
    'string.empty': 'Elegí un caso para investigar.',
    'string.hex': 'El caso elegido no es válido.',
    'string.length': 'El caso elegido no es válido.',
    'any.required': 'Elegí un caso para investigar.',
  }),
})


export const esquemaNotas = Joi.object({
  notas: Joi.string().max(500).allow('').required().messages({
    'string.max': 'Las notas no pueden tener más de {#limit} caracteres.',
    'any.required': 'Las notas son obligatorias.',
  }),
})
