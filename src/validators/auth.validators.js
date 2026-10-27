import Joi from "joi"

export const loginSchema = Joi.object({
    email: Joi.string().email({ tlds: { allow: false } }).required().messages({
        "string.empty": "El correo electrónico es obligatorio",
        "string.email": "El correo electrónico no es válido",
        "any.required": "El correo electrónico es obligatorio"
    }),
    password: Joi.string().required().messages({
        "string.empty": "La contraseña es obligatoria",
        "any.required": "La contraseña es obligatoria"
    })
})


export const registroSchema = Joi.object({
    nombre: Joi.string().trim().min(3).max(30).required().messages({
        "string.empty": "El nombre es obligatorio",
        "string.min": "El nombre debe tener al menos {#limit} caracteres",
        "string.max": "El nombre no puede tener más de {#limit} caracteres",
        "any.required": "El nombre es obligatorio"
    }),
    email: Joi.string().email({ tlds: { allow: false } }).required().messages({
        "string.empty": "El correo electrónico es obligatorio",
        "string.email": "El correo electrónico no es válido",
        "any.required": "El correo electrónico es obligatorio"
    }),
    password: Joi.string().min(6).pattern(/^(?=.*[a-zA-Z])(?=.*\d)/).required().messages({
        "string.empty": "La contraseña es obligatoria",
        "string.min": "La contraseña debe tener al menos {#limit} caracteres",
        "string.pattern.base": "La contraseña debe tener al menos una letra y un número",
        "any.required": "La contraseña es obligatoria"
    }),
    repeatPassword: Joi.any().valid(Joi.ref("password")).required().messages({
        "any.only": "Las contraseñas no coinciden",
        "any.required": "Repetí la contraseña"
    })
})