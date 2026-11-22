import { inject, injectable } from "inversify";
import { Strategy, ExtractJwt, type StrategyOptions, type VerifiedCallback } from 'passport-jwt'
import process from 'node:process';
import type { Repository } from "typeorm";
import { UserEntity } from "../entities/UserEntity.js";
import passport from "passport";
import { injectRepository } from "@panjoh/inversify-typeorm";

const jwtOptions = {
    secretOrKey: process.env.JWT_SECRET ?? 'blabla',
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
}

@injectable('Singleton')
export class JwtStrategy {
    private strategy?: Strategy;

    constructor(@injectRepository(UserEntity) private readonly userRepo: Repository<UserEntity>) {
    }

    public initialize() {
        if (this.strategy != null) {
            return;
        }

        const jwtVerify = async (payload: {sub?: string}, done: VerifiedCallback) => {
            try {
                const user = await this.verify(payload);
                done(null, user);
            } catch(err) {
                done(err);
            }
        }

        this.strategy = new Strategy(jwtOptions, jwtVerify);
        passport.use(this.strategy);

    }

    private async verify(payload: {sub?: string}) {
        if (payload.sub == null) {
            throw Error('Unauthorized');
        }

        const user = await this.userRepo.findOneBy({id: payload.sub});

        if (!user) {
            throw Error('Unauthorized');
        }

        return user;
    }

}