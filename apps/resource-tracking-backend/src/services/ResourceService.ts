import { inject, injectable } from "inversify";
import type { Repository } from "typeorm";
import { ResourceEntity } from "../entities/Resource.js";
import { ForbiddenHttpResponse, NoContentHttpResponse, NotFoundHttpResponse, UnauthorizedHttpResponse } from "@inversifyjs/http-core";
import type { UserEntity } from "../entities/UserEntity.js";
import { IoServerToken } from "@panjoh/inversify-socket-io";
import type { Server } from "socket.io";
import { injectRepository } from "@panjoh/inversify-typeorm";
import type { CreateResourceRequest, UpdateResourceRequest } from "@resource-tracking/dto";

@injectable()
export class ResourceService {
    constructor(
        @injectRepository(ResourceEntity) private readonly resourceRepo: Repository<ResourceEntity>,
        @inject(IoServerToken) private readonly io: Server,
    ) {}

    async getResources(user: UserEntity) {
        return await this.resourceRepo.find({
            where: {
                owner: {id: user.id},
            },
        });
    }

    async getResourceById(id: string, user: UserEntity) {
        const resource = await this.resourceRepo.findOne({
            where: {id},
            relations: {
                owner: true,
            }
        });

        if (resource == null) {
            throw new NotFoundHttpResponse({
                cause: 'resource-not-found',
                id,
            });
        }

        if (user.id !== resource.owner.id) {
            throw new UnauthorizedHttpResponse({
                cause: 'not-owner-of-resource',
                id,
            });
        }

        return resource;
    }

    async addToResourceValue(id: string, user: UserEntity, addent: number) {
        let resource: ResourceEntity | null = await this.getResourceById(id, user);

        if (resource == null) {
            throw new NotFoundHttpResponse({
                message: `No accessible resource with id ${id} found for user with id ${user.id}`, 
            });
        }

        await this.resourceRepo
            .createQueryBuilder('resource')
            .update(ResourceEntity)
            .setParameters({addent})
            .set({
                value: () => 'value + :addent',
                lastValueChangedAt: () => 'CURRENT_TIMESTAMP',
            })
            .execute();

        resource = await this.resourceRepo.findOneBy({id});

        if (resource == null) {
            return;
        }

        this.notifyClientsResourceValueChanged(resource);
    }

    async canUserAccessResource(id: string, user: UserEntity) {
        const resource = await this.resourceRepo.findOne({
            where: {
                id,
            },
            relations: {
                owner: true,
            },
        });
        
        if (resource == null) {
            return false;
        }

        return resource.owner.id === user.id;

    }

    async createResourceForUser(user: UserEntity, data: CreateResourceRequest) {
        const resource = this.resourceRepo.create({
            owner: user,
            ...data,
            lastValueChangedAt: new Date(),
        });

        const savedResource = await this.resourceRepo.save(resource);

        return savedResource.id;
    }


    async deleteResource(id: string, user: UserEntity) {
        if (! await this.canUserAccessResource(id, user)) {
            throw new ForbiddenHttpResponse(`current user is not allowed to delete resource with id (${id})`);
        }

        await this.resourceRepo.delete(id);

        this.io.to(`resource:${id}`).emit(`deleted:${id}`);

        return new NoContentHttpResponse();
    }

    async updateResource(user: UserEntity, id: string, request: UpdateResourceRequest) {
        if (! await this.canUserAccessResource(id, user)) {
            throw new ForbiddenHttpResponse(`current user is not allowed to update resource with id (${id})`);
        }

        await this.resourceRepo.update({id}, {
            ...request,
            lastValueChangedAt: () => 'CURRENT_TIMESTAMP',
        });

        const resource = await this.resourceRepo.findOneBy({
            id,
        });

        if (resource == null) {
            throw new NotFoundHttpResponse(`resource with id (${id}) does not exist`);
        };

        this.notifyClientsResourceValueChanged(resource);

        return new NoContentHttpResponse();
    }
    
    private notifyClientsResourceValueChanged(resource: ResourceEntity) {
        this.io.to(`resource:${resource.id}`).emit(`value-change:${resource.id}`, JSON.stringify({
            value: resource.value,
            timeStamp: resource.lastValueChangedAt,
        }));

    }
}