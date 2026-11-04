import Joi from 'joi'

export const esquemaEditarCaso = Joi.object({
    titulo: Joi.string().trim().min(3).max(100).required().messages({
        'string.empty': 'El título es obligatorio.',
        'string.min': 'El título debe tener al menos {#limit} caracteres.',
        'string.max': 'El título no puede tener más de {#limit} caracteres.',
    }),
    ubicacion: Joi.string().trim().min(2).max(100).required().messages({
        'string.empty': 'La ubicación es obligatoria.',
        'string.min': 'La ubicación debe tener al menos {#limit} caracteres.',
        'string.max': 'La ubicación no puede tener más de {#limit} caracteres.',
    }),
    dificultad: Joi.string().valid('facil', 'medio', 'dificil').required().messages({
        'any.only': 'Elegí una dificultad válida.',
        'string.empty': 'Elegí una dificultad.',
    }),
    introduccion: Joi.string().trim().min(20).max(2000).required().messages({
        'string.empty': 'La introducción es obligatoria.',
        'string.min': 'La introducción debe tener al menos {#limit} caracteres.',
        'string.max': 'La introducción no puede tener más de {#limit} caracteres.',
    }),
    pistas: Joi.array()
        .items(
            Joi.object({
                texto: Joi.string().trim().min(5).max(300).required().messages({
                    'string.empty': 'Escribí la pista o quitala.',
                    'string.min': 'La pista debe tener al menos {#limit} caracteres.',
                    'string.max': 'La pista no puede tener más de {#limit} caracteres.',
                }),
            }),
        )
        .max(3)
        .messages({
            'array.max': 'No puede haber más de {#limit} pistas.',
        }),
    solucion: Joi.object({
        motivo: Joi.string().trim().min(10).max(500).required().messages({
            'string.empty': 'El motivo es obligatorio.',
            'string.min': 'El motivo debe tener al menos {#limit} caracteres.',
            'string.max': 'El motivo no puede tener más de {#limit} caracteres.',
        }),
        explicacionFinal: Joi.string().trim().min(20).max(2000).required().messages({
            'string.empty': 'La explicación final es obligatoria.',
            'string.min': 'La explicación final debe tener al menos {#limit} caracteres.',
            'string.max': 'La explicación final no puede tener más de {#limit} caracteres.',
        }),
    }).required(),
    evidencias: Joi.array()
        .items(
            Joi.object({
                tipo: Joi.string().trim().min(2).max(40).required().messages({
                    'string.empty': 'El tipo es obligatorio.',
                    'string.min': 'El tipo debe tener al menos {#limit} caracteres.',
                    'string.max': 'El tipo no puede tener más de {#limit} caracteres.',
                }),
                descripcion: Joi.string().trim().min(10).max(500).required().messages({
                    'string.empty': 'La descripción es obligatoria.',
                    'string.min': 'La descripción debe tener al menos {#limit} caracteres.',
                    'string.max': 'La descripción no puede tener más de {#limit} caracteres.',
                }),
                contenido: Joi.string().trim().min(1).required().messages({
                    'string.empty': 'El contenido es obligatorio.',
                }),
            }),
        )
        .min(1)
        .messages({
            'array.min': 'Tiene que haber al menos {#limit} evidencia.',
        }),
    sospechosos: Joi.array()
        .items(
            Joi.object({
                nombre: Joi.string().trim().min(2).max(80).required().messages({
                    'string.empty': 'El nombre es obligatorio.',
                    'string.min': 'El nombre debe tener al menos {#limit} caracteres.',
                    'string.max': 'El nombre no puede tener más de {#limit} caracteres.',
                }),
                descripcion: Joi.string().trim().min(10).max(500).required().messages({
                    'string.empty': 'La descripción es obligatoria.',
                    'string.min': 'La descripción debe tener al menos {#limit} caracteres.',
                    'string.max': 'La descripción no puede tener más de {#limit} caracteres.',
                }),
                esCulpable: Joi.boolean().required(),
            }),
        )
        .min(2)
        .custom((sospechosos, helpers) => {
            const culpables = sospechosos.filter((s) => s.esCulpable === true)
            if (culpables.length !== 1) {
                return helpers.message('Tiene que haber exactamente un sospechoso culpable.')
            }
            return sospechosos
        })
        .messages({
            'array.min': 'Tiene que haber al menos {#limit} sospechosos.',
        }),
})

export const esquemaGenerarCaso = Joi.object({
    categoria: Joi.string().hex().length(24).required().messages({
        'string.empty': 'Elegí una categoría.',
        'string.hex': 'La categoría elegida no es válida.',
        'string.length': 'La categoría elegida no es válida.',
        'any.required': 'Elegí una categoría.',
    }),
    dificultad: Joi.string().valid('facil', 'medio', 'dificil').required().messages({
        'any.only': 'Elegí una dificultad.',
        'string.empty': 'Elegí una dificultad.',
        'any.required': 'Elegí una dificultad.',
    }),
    tema: Joi.string().trim().max(200).allow('').messages({
        'string.max': 'El tema no puede tener más de {#limit} caracteres.',
    }),
})