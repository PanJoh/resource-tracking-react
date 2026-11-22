import z from 'zod';

export const LoginRequestSchema = z.object({
    username: z.string(),
    password: z.string(),
});

export const SignUpRequestSchema = z.object({
    username: z.string(),
    password: z.string(),
    firstName: z.string(),
    familyName: z.string(),
    displayName: z.string(),
    email: z.string(),
});

export const CreateResourceRequestSchema = z.object({
    name: z.string(),
    unit: z.string(),
    value: z.number(),
});

export const AddToResourceRequestSchema = z.object({
    addent: z.number(),
});

export const LoginResponseSchema = z.object({
    token: z.string(),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type SignUpRequest = z.infer<typeof SignUpRequestSchema>;
export type CreateResourceRequest = z.infer<typeof CreateResourceRequestSchema>;
export type AddToResourceRequest = z.infer<typeof AddToResourceRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
