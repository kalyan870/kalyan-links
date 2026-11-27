CREATE TABLE IF NOT EXISTS featured_links (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(80) NOT NULL,
  detail VARCHAR(180) NOT NULL DEFAULT '',
  href TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT featured_links_https_url CHECK (href ~ '^https://')
);

CREATE INDEX IF NOT EXISTS featured_links_public_order
  ON featured_links (enabled, sort_order, id);

INSERT INTO featured_links (title, detail, href, sort_order) VALUES
  ('LinkedIn', 'Profile, education, and current work', 'https://www.linkedin.com/in/saragadamkalyan/', 10),
  ('GitHub', 'Agents, RAG, and experiments', 'https://github.com/kalyan870', 20),
  ('Substack', 'Notes on building practical AI', 'https://saragadamkalyan.substack.com', 30),
  ('AI Projects', 'Multimodal systems and local models', 'https://github.com/kalyan870/ai-projects', 40),
  ('KalyanHub', 'Learning notes, posts, and certificates', 'https://github.com/kalyan870/kalyanhub', 50),
  ('InterviewIQ', 'AI interview-prep workflow', 'https://github.com/kalyan870/interviewiq-ai', 60)
ON CONFLICT (href) DO NOTHING;
