import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import connectToDatabase from './src/lib/mongodb';
import MagicKey from './src/models/MagicKey';

dotenv.config({ path: '.env.local' });

const sampleItems = [
  {
    title: "Global Supply Chain Intelligence",
    description: "Real-time decentralized tracking of global supply chain nodes and logistics data. Powered by sovereign intelligence.",
    content_type: "data",
    thumbnail_url: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80",
    author_name: "Alchemyst Core",
    author_avatar: "https://getalchemystai.com/favicon.ico",
    views_count: 12500,
    likes_count: 850,
    magic_key: "mk-supply-chain-001",
    is_featured: true,
    nodes_count: 1420,
    data_size: "2.4 TB",
    categories: ["Logistics", "Global Trade", "Real-time"]
  },
  {
    title: "Decentralized Health Research Data",
    description: "Anonymized healthcare datasets for medical research and AI training. Securely accessible via Magic Key.",
    content_type: "document",
    thumbnail_url: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&q=80",
    author_name: "Bio-Sovereign Lab",
    views_count: 8400,
    likes_count: 620,
    magic_key: "mk-health-res-99",
    is_featured: false,
    nodes_count: 450,
    data_size: "850 GB",
    categories: ["Healthcare", "Research", "Privacy"]
  },
  {
    title: "Autonomous Vehicle Training Set",
    description: "Multi-sensor data for training autonomous systems in diverse urban environments.",
    content_type: "video",
    thumbnail_url: "https://images.unsplash.com/photo-1549890762-0a3f8933bc76?w=800&q=80",
    author_name: "Auto-Intelligence",
    views_count: 15600,
    likes_count: 1200,
    magic_key: "mk-av-training-55",
    is_featured: true,
    nodes_count: 8900,
    data_size: "15 TB",
    categories: ["AI", "Mobility", "Sensors"]
  },
  {
    title: "Sovereign Financial Mesh Network",
    description: "Real-time financial transaction data and market sentiment analysis from decentralized nodes.",
    content_type: "data",
    thumbnail_url: "https://images.unsplash.com/photo-1611974714024-46383637688c?w=800&q=80",
    author_name: "Fin-Mesh Foundation",
    views_count: 22000,
    likes_count: 3400,
    magic_key: "mk-fin-mesh-01",
    is_featured: true,
    nodes_count: 12400,
    data_size: "5.2 TB",
    categories: ["Finance", "Mesh Network", "Sentiment"]
  }
];

async function seed() {
  try {
    await connectToDatabase();
    console.log('Connected to MongoDB for seeding...');

    for (const item of sampleItems) {
      await MagicKey.findOneAndUpdate(
        { magic_key: item.magic_key },
        item,
        { upsert: true, new: true }
      );
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();
