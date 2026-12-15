import 'reflect-metadata';
import 'dotenv/config';
import { InversifyExpressHttpAdapter } from '@inversifyjs/http-express';
import { Container, inject, injectable } from 'inversify';
import process, { constrainedMemory } from 'node:process';
import http, { IncomingMessage } from 'node:http';
import { MessagesController } from './controllers/MessageController.js';
import type { UserEntity } from './entities/UserEntity.js';
import { UserService } from './services/UserService.js';
import { UserController } from './controllers/UserController.js';
import { typeOrmModule } from './data-source.js';
import { JwtGuardMiddleware } from './authentication/JwtGuardMiddleware.js';
import { JwtStrategy } from './authentication/JwtStrategy.js';
import { AuthService } from './services/AuthService.js';
import { AuthController } from './controllers/AuthController.js';
import { bindInitHandler, InitHandler, initialize, type IInitHandler } from './init-system/index.js';
import { SocketIoAuthGuard } from './authentication/socket-io-auth-guard.js';
import { CanAccessReasourceGuard } from './authentication/CanAccessResourceGuard.js';
import { ResourceController } from './controllers/ResourceController.js';
import { ResourceService } from './services/ResourceService.js';
import { ParseSignUpRequest } from './dto/sign-up-request.js';
import cors from 'cors'
import type { Middleware } from '@inversifyjs/http-core';
import express from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import { SocketIoServer } from '@panjoh/inversify-socket-io';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { ResourceValueSubscribeHandler } from './socket-io-handlers/resource-value.handler.js';
import { ResourceValueUnsubscribeHandler } from './socket-io-handlers/resource-value-unsubscribe.handler.js';
import { addDtoPipes } from './dto/index.js';

const redisHost = process.env.REDIS_HOST || 'localhost'

const pubClient = createClient({ url: `redis://${redisHost}:6379`});
const subClient = pubClient.duplicate();

await Promise.all([
    pubClient.connect(),
    subClient.connect(),
]);


@InitHandler()
class TestInitializer implements IInitHandler {
    initialize(): void {
        console.log('test initialization');
    }
}


const requestUserMap = new WeakMap<IncomingMessage, UserEntity>();

class CorsMiddleware implements Middleware<express.Request, express.Response, express.NextFunction> {
    private cors = cors({
        origin: ['http://localhost:5173', 'http://localhost:4200', 'http://resource-tracking.freedynamicdns.org:5173'],
    });

    execute(request: express.Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>, response: express.Response<any, Record<string, any>>, next: express.NextFunction) {
        return this.cors(request, response, next);    
    }
}


const container = new Container();
bindInitHandler(TestInitializer, container);
container.bind(SocketIoAuthGuard).toSelf();
container.bind(CanAccessReasourceGuard).toSelf();
container.bind(ResourceController).toSelf();
container.bind(ResourceService).toSelf();
container.bind(AuthService).toSelf();
container.bind(JwtStrategy).toSelf();
container.bind(JwtGuardMiddleware).toSelf();
container.load(typeOrmModule);
container.bind(MessagesController).toSelf().inSingletonScope();
container.bind(UserController).toSelf().inSingletonScope();
container.bind(AuthController).toSelf().inSingletonScope();
container.bind(UserService).toSelf();
addDtoPipes(container);
container.bind(CorsMiddleware).toSelf();
container.bind(ResourceValueSubscribeHandler).toSelf();
container.bind(ResourceValueUnsubscribeHandler).toSelf();

await initialize(container);

const adapter = new InversifyExpressHttpAdapter(container, {
    useJson: true,
});



adapter.applyGlobalMiddleware(CorsMiddleware);

const application = await adapter.build();

const server = http.createServer(application);

const socketIoServer = new SocketIoServer(server, container, {
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:4200', 'http://resource-tracking.freedynamicdns.org:5173'],
        methods: ['GET', 'POST'],
    },
    adapter: createAdapter(pubClient, subClient),
});

await socketIoServer.run();

server.listen(Number(process.env.SERVER_PORT ?? '3000'));
