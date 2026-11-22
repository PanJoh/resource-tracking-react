import { createHash } from 'node:crypto';
import { injectable } from "inversify";
import jwt from 'jsonwebtoken';
import type { Repository } from "typeorm";
import { UserEntity } from "../entities/UserEntity.js";
import process from 'node:process';
import { UnauthorizedHttpResponse } from '@inversifyjs/http-core';
import { injectRepository } from '@panjoh/inversify-typeorm';
import type { SignUpRequest } from '@resource-tracking/dto';

@injectable('Singleton')
export class AuthService {

    constructor(
        @injectRepository(UserEntity) private readonly userRepo: Repository<UserEntity>,
    ) {}

    async login(username: string, password: string) {
        const user = await this.userRepo.findOneBy({username});

        if (!user) {
            throw new UnauthorizedHttpResponse({
                message: 'Invalide Credentials',
            });
        }

        const hashedPwd = createHash('sha512').update(password).digest('hex');

        if (hashedPwd != user.password) {
            throw Error('invalide password');
        }

        return { token: jwt.sign({sub: user.id}, process.env.JWT_SECRET ?? '', {
            expiresIn: '1h',
            algorithm: 'HS512',
        })};
    }

    async signUp(request: SignUpRequest): Promise<{ id: string }> {
        const hashedPwd = createHash('sha512').update(request.password).digest('hex');

        const newUser = this.userRepo.create({
            ...request,
            password: hashedPwd,
        });

        const userEntity = await this.userRepo.save(newUser);
        return { id: userEntity.id };
    }

    async verify(token: string) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET ?? '');
            const user = await this.userRepo.findOneBy({id: decoded.sub as string})
            return user;
        } catch (err) {
            const error = err as Error;
            console.error(error.message);
            return null;
        }
    }
}