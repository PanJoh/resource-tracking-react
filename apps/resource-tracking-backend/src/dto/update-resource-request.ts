import { UpdateResourceRequestSchema } from "@resource-tracking/dto";
import { ZodPipe } from '../zod-utilities/index.js'; 


export const ParseUpdateResourceRequest = ZodPipe(UpdateResourceRequestSchema);