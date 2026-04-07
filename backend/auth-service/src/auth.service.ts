import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './auth.schema';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import * as crypto from 'crypto';
import * as nodemailer from 'nodemailer';
import validator from 'validator';

class AuthError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
  }
}

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  private assertEnv(name: string) {
    const value = process.env[name];
    if (!value) {
      throw new AuthError(`${name} is not configured`, 500);
    }
    return value;
  }

  private badRequest(message: string): never {
    throw new AuthError(message, 400);
  }

  private unauthorized(message: string): never {
    throw new AuthError(message, 401);
  }

  private notFound(message: string): never {
    throw new AuthError(message, 404);
  }

  private conflict(message: string): never {
    throw new AuthError(message, 409);
  }

  async createUser(data: any) {
    const username = data.username?.trim();
    const email = data.email?.trim().toLowerCase();
    const password = data.password;
    const role = (data.role || 'customer').toLowerCase();

    if (!username || !email || !password) this.badRequest('All fields are required');
    if (!['customer', 'driver', 'admin'].includes(role)) this.badRequest('Invalid role');
    if (!validator.isEmail(email)) this.badRequest('Email must be valid');
    if (!validator.isStrongPassword(password, { minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 }))
      this.badRequest('Password must contain uppercase, lowercase, number and special character');

    const existing = await this.userModel.findOne({ email });
    if (existing) this.conflict('User already exists');

    const hashPassword = await bcrypt.hash(password, 10);
    const user = await this.userModel.create({ username, email, password: hashPassword, role });

    return { userId: user._id, username: user.username, email: user.email, role: user.role };
  }

  async loginUser(data: any) {
    const email = data.email?.trim().toLowerCase();
    const password = data.password;

    if (!email || !password) this.badRequest('Email and password are required');
    if (!validator.isEmail(email)) this.badRequest('Email must be valid');

    const user = await this.userModel.findOne({ email });
    if (!user) this.notFound('User does not exist');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) this.unauthorized('Password is incorrect');

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      this.assertEnv('JWT_SECRET'),
      { expiresIn: '1h' },
    );

    return { token, userId: user._id, username: user.username, email: user.email, role: user.role };
  }

  async getDrivers() {
    return this.userModel.find({ role: 'driver' }).select('_id username email role').sort({ createdAt: -1 });
  }

  async forgotPassword(email: string) {
    const cleanEmail = email?.trim().toLowerCase();
    if (!cleanEmail) this.badRequest('Email is required');
    if (!validator.isEmail(cleanEmail)) this.badRequest('Email must be valid');

    const user = await this.userModel.findOne({ email: cleanEmail });
    if (!user) this.notFound('User not found');

    this.assertEnv('EMAIL_USER');
    this.assertEnv('EMAIL_PASS');

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    user.resetOtp = hashedOtp;
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await this.transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: cleanEmail,
      subject: 'Your Password Reset OTP',
      html: `<h2>Password Reset OTP</h2><p>Your OTP is: <b>${otp}</b></p><p>Expires in 10 minutes.</p>`,
    });

    return { message: 'OTP sent to your email' };
  }

  async verifyOtp(email: string, otp: string) {
    const cleanEmail = email?.trim().toLowerCase();
    const user = await this.userModel.findOne({ email: cleanEmail });
    if (!user) this.notFound('User not found');

    const hashedOtp = crypto.createHash('sha256').update(String(otp)).digest('hex');
    if (!user.resetOtp || !user.resetOtpExpires) this.badRequest('OTP not requested');
    if (user.resetOtpExpires < new Date()) this.badRequest('OTP expired');
    if (user.resetOtp !== hashedOtp) this.badRequest('Invalid OTP');

    return { message: 'OTP verified successfully' };
  }

  async resetPassword(email: string, otp: string, newPassword: string) {
    const cleanEmail = email?.trim().toLowerCase();
    if (!validator.isStrongPassword(newPassword, { minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 }))
      this.badRequest('Password must contain uppercase, lowercase, number and special character');

    const user = await this.userModel.findOne({ email: cleanEmail });
    if (!user) this.notFound('User not found');

    const hashedOtp = crypto.createHash('sha256').update(String(otp)).digest('hex');
    if (!user.resetOtp || !user.resetOtpExpires) this.badRequest('OTP not requested');
    if (user.resetOtpExpires < new Date()) this.badRequest('OTP expired');
    if (user.resetOtp !== hashedOtp) this.badRequest('Invalid OTP');

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetOtp = null as any;
    user.resetOtpExpires = null as any;
    await user.save();

    return { message: 'Password reset successful' };
  }
}
