import mongoose, { Schema, Document, model, models } from 'mongoose';

export interface IMagicKey extends Document {
  title: string;
  description: string;
  content_type: string;
  thumbnail_url: string;
  author_name: string;
  author_avatar?: string;
  views_count: number;
  likes_count: number;
  magic_key: string;
  is_featured: boolean;
  nodes_count?: number;
  data_size?: string;
  categories: string[];
  created_at: Date;
}

const MagicKeySchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  content_type: { type: String, required: true },
  thumbnail_url: { type: String, required: true },
  author_name: { type: String, required: true },
  author_avatar: { type: String },
  views_count: { type: Number, default: 0 },
  likes_count: { type: Number, default: 0 },
  magic_key: { type: String, required: true, unique: true },
  is_featured: { type: Boolean, default: false },
  nodes_count: { type: Number, default: 0 },
  data_size: { type: String },
  categories: { type: [String], default: [] },
  created_at: { type: Date, default: Date.now },
});

export default models.MagicKey || model<IMagicKey>('MagicKey', MagicKeySchema);
