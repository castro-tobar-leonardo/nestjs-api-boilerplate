import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ItemDocument = HydratedDocument<Item>;

@Schema({ timestamps: true })
export class Item {
  @Prop({ required: true, trim: true })
  public name: string;

  @Prop({ required: true, trim: true })
  public category: string;
}

export const ItemSchema = SchemaFactory.createForClass(Item);