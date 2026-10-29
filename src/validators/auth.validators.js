import Joi from 'joi'

export const esquemaRegistro = Joi.object({
    nombre: Joi.string().trim().min(3).max(30).required().messages({
        'string.empty': 'Ingresá tu nombre.',
        'string.min': 'El nombre debe tener al menos {#limit} caracteres.',
        'string.max': 'El nombre no puede tener más de {#limit} caracteres.',
        'any.required': 'El nombre es obligatorio.',
    }),

    email: Joi.string().trim().email({ tlds: { allow: false } }).required().messages({
        'string.empty': 'Ingresá tu correo electrónico.',
        'string.email': 'Ingresá un correo válido.',
        'any.required': 'El correo es obligatorio.',
    }),

    password: Joi.string()
        .min(6)
        .pattern(/^(?=.*[a-zA-Z])(?=.*\d)/)
        .required()
        .messages({
            'string.empty': 'Ingresá una contraseña.',
            'string.min': 'La contraseña debe tener al menos {#limit} caracteres.',
            'string.pattern.base': 'La contraseña debe tener al menos una letra y un número.',
            'any.required': 'La contraseña es obligatoria.',
        }),

    repeatPassword: Joi.string()
        .valid(Joi.ref('password'))
        .required()
        .messages({
            'any.only': 'Las contraseñas no coinciden.',
            'string.empty': 'Repetí tu contraseña.',
            'any.required': 'Repetí tu contraseña.',
        }),
})


export const loginSchema = Joi.object({
    email: Joi.string().trim().email({ tlds: { allow: false } }).required().messages({
        'string.empty': 'Ingresá tu correo electrónico.',
        'string.email': 'Ingresá un correo válido.',
        'any.required': 'El correo es obligatorio.',
    }),

    password: Joi.string().required().messages({
        'string.empty': 'Ingresá tu contraseña.',
        'any.required': 'La contraseña es obligatoria.',
    }),
})