import { Body, Controller, Get, Post, Query } from '@inversifyjs/http-core';

@Controller('/messages')
export class MessagesController {
    @Get('/hello')
    getHelloMessage(@Query({name: 'name'}) name: string) {
        return { message: `Hello ${name}`};
    }

    @Post('/')
    postMessage(@Body({name: 'name'}) name: string, @Body({name: 'message'}) message: string) {
        return `sending message "${message}" from ${name}`;
    }
}