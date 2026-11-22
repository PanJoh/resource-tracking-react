import type { ExpressGuard } from "@inversifyjs/http-express";
import { injectable } from "inversify";
import { type Request } from 'express';

@injectable()
export class CanAccessReasourceGuard implements ExpressGuard {
    public async activate(request: Request): Promise<boolean> {
        console.log(request.params.id);
        return true;
    }
}