-- ============================================
-- NestMarket India — Supabase Schema
-- Owner: Sumanth Boyella © 2026
-- Paste this in Supabase → SQL Editor → Run
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  location TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- LISTINGS
CREATE TABLE IF NOT EXISTS listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(15,2),
  price_label TEXT,
  category TEXT DEFAULT 'other',
  listing_type TEXT DEFAULT 'sale',
  status TEXT DEFAULT 'active',
  badge TEXT,
  badge_color TEXT,
  location TEXT,
  state TEXT,
  details TEXT,
  contact TEXT,
  images TEXT[] DEFAULT '{}',
  view_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SAVED LISTINGS
CREATE TABLE IF NOT EXISTS saved_listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);

-- MESSAGES
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID REFERENCES listings(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_category ON listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_state ON listings(state);
CREATE INDEX IF NOT EXISTS idx_listings_created ON listings(created_at DESC);

-- ROW LEVEL SECURITY
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view active listings" ON listings
  FOR SELECT USING (status = 'active');

CREATE POLICY "Logged in users can insert listings" ON listings
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update own listings" ON listings
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own listings" ON listings
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Public profiles viewable" ON users
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users manage own saved" ON saved_listings
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users read own messages" ON messages
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users send messages" ON messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- SAMPLE DATA (optional — remove if you want a clean start)
INSERT INTO listings (title, description, price, price_label, category, listing_type, location, state, details, badge, badge_color, images, status) VALUES
('3BHK Apartment in Banjara Hills', 'Spacious 3BHK with modular kitchen and 2 car parking.', 8500000, '₹85 Lakh', 'realestate', 'sale', 'Hyderabad, Telangana', 'Telangana', '3 bd · 2 ba · 1400 sqft', 'HOT', '#FF4D4D', ARRAY['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80'], 'active'),
('Royal Enfield Classic 350', 'Single owner, well maintained, all papers clear.', 145000, '₹1.45 Lakh', 'cars', 'sale', 'Bangalore, Karnataka', 'Karnataka', '2022 · 8,000 km · BS6', 'DEAL', '#00C896', ARRAY['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80'], 'active'),
('iPhone 15 Pro 128GB', 'Brand new sealed box, Indian warranty.', 120000, '₹1,20,000', 'electronics', 'sale', 'Delhi, Delhi', 'Delhi', '128GB · Black Titanium · Sealed', 'NEW', '#A259FF', ARRAY['https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80'], 'active'),
('2BHK Flat for Rent - Koramangala', 'Fully furnished, 2 mins walk from metro.', 25000, '₹25,000/mo', 'realestate', 'rent', 'Bangalore, Karnataka', 'Karnataka', '2 bd · 2 ba · 950 sqft', 'FEATURED', '#FFD700', ARRAY['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80'], 'active'),
('Senior Software Engineer - Bangalore', 'We are hiring for React + Node.js engineers.', 2500000, '₹20–35 LPA', 'jobs', 'job', 'Bangalore, Karnataka', 'Karnataka', 'Full-time · Hybrid · 5+ yrs exp', 'HIRING', '#00C896', ARRAY['https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80'], 'active'),
('2 Acre Agricultural Land', 'Fertile land with borewell, near highway.', 2500000, '₹25 Lakh', 'agriculture', 'sale', 'Nashik, Maharashtra', 'Maharashtra', '2 Acres · Borewell · Road access', 'EXCLUSIVE', '#1E90FF', ARRAY['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=80'], 'active'),
('Maruti Swift ZXI 2021', 'First owner, accident-free, service history available.', 680000, '₹6.8 Lakh', 'cars', 'sale', 'Chennai, Tamil Nadu', 'Tamil Nadu', '2021 · Petrol · 28,000 km · Auto', 'DEAL', '#FF8C00', ARRAY['https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80'], 'active'),
('Teak Wood Sofa Set 5 Seater', 'Solid teak, brand new, custom upholstery available.', 45000, '₹45,000', 'furniture', 'sale', 'Jaipur, Rajasthan', 'Rajasthan', '5 Seater · Teak · Includes cushions', 'LUXURY', '#C0C0C0', ARRAY['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80'], 'active');
