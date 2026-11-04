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


export const esquemaHipotesis = Joi.object({
  hipotesis: Joi.string().trim().min(10).max(1000).required().messages({
    'string.empty': 'Escribí tu hipótesis.',
    'string.min': 'La hipótesis debe tener al menos {#limit} caracteres.',
    'string.max': 'La hipótesis no puede tener más de {#limit} caracteres.',
    'any.required': 'La hipótesis es obligatoria.',
  }),
})

export const esquemaVeredicto = Joi.object({
  sospechosoElegido: Joi.string().hex().length(24).required().messages({
    'string.base': 'Elegí al sospechoso que creés culpable.',
    'string.empty': 'Elegí al sospechoso que creés culpable.',
    'string.hex': 'El sospechoso elegido no es válido.',
    'string.length': 'El sospechoso elegido no es válido.',
    'any.required': 'Elegí al sospechoso que creés culpable.',
  }),

  evidenciasMarcadas: Joi.array()
    .items(Joi.string().hex().length(24))
    .min(1)
    .required()
    .messages({
      'array.base': 'Marcá al menos una evidencia que respalde tu acusación.',
      'array.min': 'Marcá al menos una evidencia que respalde tu acusación.',
      'any.required': 'Marcá al menos una evidencia que respalde tu acusación.',
    }),

  justificacion: Joi.string().trim().min(20).max(1000).required().messages({
    'string.empty': 'Justificá tu decisión.',
    'string.min': 'La justificación debe tener al menos {#limit} caracteres.',
    'string.max': 'La justificación no puede tener más de {#limit} caracteres.',
    'any.required': 'La justificación es obligatoria.',
  }),
})
