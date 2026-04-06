import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true }) username: string;
  @Prop({ required: true, unique: true }) email: string;
  @Prop({ required: true }) password: string;
  @Prop({ enum: ['customer', 'driver', 'admin'], default: 'customer' }) role: string;
  @Prop({ default: null }) resetOtp: string;
  @Prop({ default: null }) resetOtpExpires: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);