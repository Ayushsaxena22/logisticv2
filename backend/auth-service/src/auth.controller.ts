import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern('auth.signup')
  async signup(@Payload() data: any) {
    try {
      const result = await this.authService.createUser(data);
      return { success: true, data: result };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  @MessagePattern('auth.login')
  async login(@Payload() data: any) {
    try {
      const result = await this.authService.loginUser(data);
      return { success: true, data: result };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  @MessagePattern('auth.forgot-password')
  async forgotPassword(@Payload() data: any) {
    try {
      const result = await this.authService.forgotPassword(data.email);
      return { success: true, data: result };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  @MessagePattern('auth.verify-otp')
  async verifyOtp(@Payload() data: any) {
    try {
      const result = await this.authService.verifyOtp(data.email, data.otp);
      return { success: true, data: result };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  @MessagePattern('auth.reset-password')
  async resetPassword(@Payload() data: any) {
    try {
      const result = await this.authService.resetPassword(data.email, data.otp, data.newPassword);
      return { success: true, data: result };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  @MessagePattern('auth.get-drivers')
  async getDrivers() {
    try {
      const result = await this.authService.getDrivers();
      return { success: true, data: result };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
}