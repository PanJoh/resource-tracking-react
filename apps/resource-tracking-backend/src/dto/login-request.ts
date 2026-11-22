import { LoginRequestSchema } from "@resource-tracking/dto";
import { ZodPipe, type SchemaType } from "../zod-utilities/index.js";

export const ParseLoginRequest = ZodPipe(LoginRequestSchema);