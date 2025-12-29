import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import connectToDatabase from '@/lib/mongodb';
import MagicKey from '@/models/MagicKey';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const featured = searchParams.get('featured');
  const search = searchParams.get('search');
  const limit = parseInt(searchParams.get('limit') || '20');
  const offset = parseInt(searchParams.get('offset') || '0');

  const fetchSupabase = async () => {
    let query = supabase
      .from('shared_items')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (type && type !== 'all') {
      query = query.eq('content_type', type);
    }

    if (featured === 'true') {
      query = query.eq('is_featured', true);
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  };

  const fetchMongo = async () => {
    try {
      await connectToDatabase();
      
      let query: any = {};
      if (type && type !== 'all') query.content_type = type;
      if (featured === 'true') query.is_featured = true;
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      const items = await MagicKey.find(query)
        .sort({ created_at: -1 })
        .skip(offset)
        .limit(limit)
        .lean();

      return items.map((item: any) => ({
        ...item,
        id: item._id.toString(),
        _id: undefined,
        __v: undefined
      }));
    } catch (e) {
      console.error('MongoDB fetch error:', e);
      return [];
    }
  };

  const [supabaseResult, mongoResult] = await Promise.allSettled([
    fetchSupabase(),
    fetchMongo()
  ]);

  const supabaseData = supabaseResult.status === 'fulfilled' ? supabaseResult.value : [];
  const mongoData = mongoResult.status === 'fulfilled' ? mongoResult.value : [];

  // Combine and sort by date
  const combined = [...supabaseData, ...mongoData].sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return NextResponse.json(combined.slice(0, limit));
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const magicKey = `mk-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
  
  // By default, new items go to Supabase for now, or we can add a flag
  // Let's stick to Supabase for POST unless specified
  
  const { data, error } = await supabase
    .from('shared_items')
    .insert({
      ...body,
      magic_key: magicKey,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
