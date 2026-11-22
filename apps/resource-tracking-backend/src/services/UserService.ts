import { injectable } from "inversify";
import type { Repository } from "typeorm";
import { UserEntity } from "../entities/UserEntity.js";
import { injectRepository } from "@panjoh/inversify-typeorm";

@injectable('Singleton')
export class UserService {
    constructor(@injectRepository(UserEntity) private readonly userRepo: Repository<UserEntity>) {}

    async getAll(): Promise<UserEntity[]> {
        return await this.userRepo.find();
    }
}