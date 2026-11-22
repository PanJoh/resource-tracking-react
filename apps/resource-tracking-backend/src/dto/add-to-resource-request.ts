import { AddToResourceRequestSchema } from "@resource-tracking/dto";
import { ZodPipe } from "../zod-utilities/index.js";

export const ParseAddToResourceRequest = ZodPipe(AddToResourceRequestSchema);