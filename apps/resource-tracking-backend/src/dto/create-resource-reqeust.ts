import { CreateResourceRequestSchema } from "@resource-tracking/dto";
import { ZodPipe } from "../zod-utilities/index.js";


export const ParseCreateResourceRequest = ZodPipe(CreateResourceRequestSchema);
