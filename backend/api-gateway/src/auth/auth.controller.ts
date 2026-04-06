import { Controller, Post, Get, Body, Inject, UseGuards, Req, HttpException, HttpStatus } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { JwtGuard } from '../guards/jwt.guard';

@Controller('api/auth')
export class AuthGatewayController {
  constructor(@Inject('AUTH_SERVICE') private authClient: ClientProxy) {}

  private async send(pattern: string, data: any) {
    const res: any = await firstValueFrom(this.authClient.send(pattern, data));
    if (!res.success) throw new HttpException(res.error, HttpStatus.BAD_REQUEST);
    return res;
  }

  @Post('signup')
  async signup(@Body() body: any) {
    return this.send('auth.signup', body);
  }

  @Post('login')
  async login(@Body() body: any) {
    return this.send('auth.login', body);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: any) {
    return this.send('auth.forgot-password', body);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() body: any) {
    return this.send('auth.verify-otp', body);
  }

  @Post('reset-password')
  async resetPassword(@Body() body: any) {
    return this.send('auth.reset-password', body);
  }

  @Get('drivers')
  @UseGuards(JwtGuard)
  async getDrivers() {
    return this.send('auth.get-drivers', {});
  }
}