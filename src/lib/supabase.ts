import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type SharedItem = {
  id: string;
  title: string;
  description: string | null;
  content_type: 'document' | 'website' | 'slides' | 'video' | 'image' | 'audio' | 'data';
  thumbnail_url: string | null;
  preview_url: string | null;
  magic_key: string;
  author_name: string;
  author_avatar: string | null;
  views_count: number;
  likes_count: number;
  tags: string[] | null;
  metadata: Record<string, unknown>;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
};
