import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';

const toErrorResponse = (error: unknown) => {
  if (error instanceof Error) {
    const statusCode =
      typeof (error as Error & { statusCode?: unknown }).statusCode === 'number'
        ? ((error as Error & { statusCode: number }).statusCode)
        : 500;

    return { success: false, error: error.message, statusCode };
  }

  return { success: false, error: 'Unexpected auth service error', statusCode: 500 };
};

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern('auth.signup')
  async signup(@Payload() data: any) {
    try {
      const result = await this.authService.createUser(data);
      return { success: true, data: result };
    } catch (e) {
      return toErrorResponse(e);
    }
  }

  @MessagePattern('auth.login')
  async login(@Payload() data: any) {
    try {
      const result = await this.authService.loginUser(data);
      return { success: true, data: result };
    } catch (e) {
      return toErrorResponse(e);
    }
  }

  @MessagePattern('auth.forgot-password')
  async forgotPassword(@Payload() data: any) {
    try {
      const result = await this.authService.forgotPassword(data.email);
      return { success: true, data: result };
    } catch (e) {
      return toErrorResponse(e);
    }
  }

  @MessagePattern('auth.verify-otp')
  async verifyOtp(@Payload() data: any) {
    try {
      const result = await this.authService.verifyOtp(data.email, data.otp);
      return { success: true, data: result };
    } catch (e) {
      return toErrorResponse(e);
    }
  }

  @MessagePattern('auth.reset-password')
  async resetPassword(@Payload() data: any) {
    try {
      const result = await this.authService.resetPassword(data.email, data.otp, data.newPassword);
      return { success: true, data: result };
    } catch (e) {
      return toErrorResponse(e);
    }
  }

  @MessagePattern('auth.get-drivers')
  async getDrivers() {
    try {
      const result = await this.authService.getDrivers();
      return { success: true, data: result };
    } catch (e) {
      return toErrorResponse(e);
    }
  }
}
