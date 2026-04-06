import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

@Schema({ _id: false })
class Timeline {
  @Prop({ enum: ['pending','approved','assigned','out_for_delivery','delivered'], required: true }) status: string;
  @Prop({ default: '' }) note: string;
  @Prop({ type: Types.ObjectId, required: true }) changedBy: Types.ObjectId;
  @Prop({ enum: ['customer','admin','driver'], required: true }) role: string;
  @Prop({ default: Date.now }) at: Date;
}
const TimelineSchema = SchemaFactory.createForClass(Timeline);

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, required: true }) customer: Types.ObjectId;
  @Prop({ default: '' }) customerEmail: string;  
  @Prop({ type: Types.ObjectId, default: null }) driver: Types.ObjectId;
  @Prop({ default: '' }) driverEmail: string;    
  @Prop({ required: true, trim: true }) source: string;
  @Prop({ required: true, trim: true }) destination: string;
  @Prop({ required: true, min: 0.1 }) weight: number;
  @Prop({ required: true, min: 0 }) price: number;
  @Prop({ enum: ['pending','approved','assigned','out_for_delivery','delivered'], default: 'pending' }) status: string;
  @Prop({ type: [TimelineSchema], default: [] }) timeline: Timeline[];
}

export const OrderSchema = SchemaFactory.createForClass(Order);