import { ApplyMiddleware, Body, Controller, Delete, Get, Params, Post, Put } from "@inversifyjs/http-core";
import { inject } from "inversify";
import { ResourceService } from "../services/ResourceService.js";
import { JwtGuardMiddleware } from "../authentication/JwtGuardMiddleware.js";
import { CurrentUser } from "../decorators/user-decorator.js";
import type { UserEntity } from "../entities/UserEntity.js";
import { ParseAddToResourceRequest } from "../dto/add-to-resource-request.js";
import { ParseCreateResourceRequest } from "../dto/create-resource-reqeust.js";
import type { AddToResourceRequest, CreateResourceRequest, UpdateResourceRequest } from "@resource-tracking/dto";
import { ParseUpdateResourceRequest } from "../dto/update-resource-request.js";
import type { id } from "zod/locales";


@Controller('/api/resources')
export class ResourceController {
    constructor(@inject(ResourceService) private readonly resourceService: ResourceService) {}

    @Get('/')
    @ApplyMiddleware(JwtGuardMiddleware)
    async getResources(@CurrentUser() user: UserEntity) {
        return await this.resourceService.getResources(user);
    }

    @Get('/:id')
    @ApplyMiddleware(JwtGuardMiddleware)
    async getResource(@Params({ name: 'id'}) id: string, @CurrentUser() user: UserEntity) {
        const resource = await this.resourceService.getResourceById(id, user);

        return {
            id: resource.id,
            name: resource.name,
            value: resource.value,
            unit: resource.unit,
            timeStamp: resource.lastValueChangedAt,
        };
        
    }

    @Put('/:id/value-add')
    @ApplyMiddleware(JwtGuardMiddleware)
    async addToResourceValue(
        @CurrentUser() user: UserEntity,
        @Params({name: 'id'}) id: string,
        @Body(ParseAddToResourceRequest) request: AddToResourceRequest,
    ) {
        await this.resourceService.addToResourceValue(id, user, request.addent);
    }

    @Post()
    @ApplyMiddleware(JwtGuardMiddleware)
    async createResource(@CurrentUser() user: UserEntity, @Body(ParseCreateResourceRequest) request: CreateResourceRequest) {
        return await this.resourceService.createResourceForUser(user, request);
    }

    @Put('/:id')
    @ApplyMiddleware(JwtGuardMiddleware)
    async updateResource(
        @CurrentUser() user: UserEntity,
        @Params({name: 'id'}) id: string,
        @Body(ParseUpdateResourceRequest) request: UpdateResourceRequest
    ) {
        return await this.resourceService.updateResource(user, id, request);
    }

    @Delete('/:id')
    @ApplyMiddleware(JwtGuardMiddleware)
    async deleteResource(@CurrentUser() user: UserEntity, @Params({name: 'id'}) id: string) {
        await this.resourceService.deleteResource(id, user);
    }
}