import { Body, Controller, Post } from "@inversifyjs/http-core";
import { inject } from "inversify";
import { AuthService } from "../services/AuthService.js";
import { ParseSignUpRequest } from "../dto/sign-up-request.js";
import { ParseLoginRequest } from "../dto/login-request.js";
import type { LoginRequest, SignUpRequest } from "@resource-tracking/dto";

@Controller('/api/auth')
export class AuthController {

    constructor(@inject(AuthService) private readonly authService: AuthService) {}

    @Post('/login')
    async login(@Body(ParseLoginRequest) request: LoginRequest) {
        return await this.authService.login(request.username, request.password)
    }

    @Post('/sign-up')
    async signUp(@Body(ParseSignUpRequest) request: SignUpRequest) {
        return await this.authService.signUp(request);  
    }
}