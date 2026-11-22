import { ApplyMiddleware, Controller, Get } from "@inversifyjs/http-core";
import { inject } from "inversify";
import { UserService } from "../services/UserService.js";
import { JwtGuardMiddleware } from "../authentication/JwtGuardMiddleware.js";
import { CurrentUser } from "../decorators/user-decorator.js";
import { UserEntity } from "../entities/UserEntity.js";


@Controller('api/users')
export class UserController {
    constructor(@inject(UserService) private readonly userService: UserService) {}

    @Get()
    @ApplyMiddleware(JwtGuardMiddleware)
    async getAllUsers() {
        return {
            users: await this.userService.getAll(),
        }
    }

    @Get('/my-name')
    @ApplyMiddleware(JwtGuardMiddleware)
    getMyName(@CurrentUser() user: UserEntity) {
        return {
            yourName: user.firstName,
        }
    }

    @Get('/current')
    @ApplyMiddleware(JwtGuardMiddleware)
    getCurrentUser(@CurrentUser() user: UserEntity) {
        return {
            id: user.id,
            username: user.username,
            displayName: user.displayName,
            firstName: user.firstName,
            familyName: user.familyName,
        };
    }
}