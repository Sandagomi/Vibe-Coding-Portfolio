-- posts table
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  cover_url TEXT,
  published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- portfolio
CREATE TABLE IF NOT EXISTS portfolio (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  images TEXT, -- comma separated URLs OR change to JSON or separate table
  project_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- example seed
INSERT INTO posts (title, slug, content, excerpt, published) VALUES
('Hello world', 'hello-world', 'My first blog post content...', 'A short excerpt here', true);
