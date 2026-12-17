import {z} from "zod";

export const signUpSchema = z.object({
    name :
        z.string()
        .trim()
        .min(3,"enter valid name")
        .max(25,"enter valid name")
        ,
    age :
        z.number()
        .min(10," age should be greter than 9")
        .max(100," age should be less than 101")
        .optional(),
    email: z.preprocess(
        (value)=> typeof value == "string" ? value.trim().toLowerCase():"",
        z.email("Email must be valid")
    ),
    password: 
        z.string()
        .min(8)
        .max(30)
        .regex(
            /[^A-Za-z0-9]/,
            "Password should contain at least one special character")

})

export const loginSchema = z.object({
    email: z.preprocess(
        (value)=> typeof value == "string" ? value.trim().toLowerCase():"",
        z.email("Email must be valid")
    ),
    password:
        z.string()
        .min(8,"password should contain atleast 8 characters")
        .max(30,"password should contain less tham 30 characters")
        .regex(/[A-Z]/,"Password should contain atleast 1 capital letter ")
        .regex(/[a-z]/,"Passwrod should contain atleast 1 small leter")
        .regex(/[0-9]/,"password should contain atleast 1 number")
        .regex(/[!@#$%^&*()_+-=]/,"password should contain atleast 1 special character")

})
