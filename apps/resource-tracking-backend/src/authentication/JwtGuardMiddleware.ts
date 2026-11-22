import type { ExpressMiddleware } from "@inversifyjs/http-express";
import { inject, injectable } from "inversify";
import { JwtStrategy } from "./JwtStrategy.js";
import type { Request, Response, NextFunction } from "express";
import passport from "passport";

type CommonError = {
    type: 'custom-error',
    err: any,
};

type ResponseError = {
    type: 'response-error',
    response: {
        data: string;
        statusCode: number;
        errorMessage: string;
    };
};

type AuthError = CommonError | ResponseError;

@injectable()
export class JwtGuardMiddleware implements ExpressMiddleware {
    constructor(@inject(JwtStrategy) private readonly strategy: JwtStrategy) {}

    async execute(request: Request, response: Response, next: NextFunction): Promise<void> {
        this.strategy.initialize();
        try {
            const user = await new Promise((resolve, reject) => {
                passport.authenticate('jwt', (err: any, user: Express.User, info: {message: string}) => {
                    if (err) {
                        reject({type: 'custom-error', err})
                        return;
                    }

                    if (!user) {
                        reject({
                            type: 'response-error',
                            response: {
                                statusCode: 401,
                                data: info.message,
                                errorMsg: "user is not authenticated", 
                            }
                        });
                        return;                        
                    }

                    resolve(user);
                })(request, response, next);
            });

            request.user = user as Express.User;
            next();
        } catch (err: unknown) {
            const authError = err as AuthError;
            if (authError.type == 'custom-error') {
                next(authError.err);
            } else {
                response.status(authError.response.statusCode).send(authError.response);
            }
        }
    }
}