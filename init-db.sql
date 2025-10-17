-- Create tables for the doc simulator

-- Roles table
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  image_url TEXT,
  system_prompt TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Scenarios table
CREATE TABLE IF NOT EXISTS scenarios (
  id SERIAL PRIMARY KEY,
  role_id INTEGER REFERENCES roles(id),
  title VARCHAR(255) NOT NULL,
  situation_text TEXT,
  goal_text TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id SERIAL PRIMARY KEY,
  token VARCHAR(255) UNIQUE NOT NULL,
  scenario_id INTEGER REFERENCES scenarios(id),
  created_at TIMESTAMP DEFAULT NOW(),
  finished_at TIMESTAMP
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES sessions(id),
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_messages_session_id ON messages(session_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);

-- Insert default role and scenario
INSERT INTO roles (name, image_url, system_prompt) VALUES 
(
  'Доктор',
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop&crop=face',
  'Вы - опытный врач-терапевт. Ваша задача - провести консультацию с пациентом. Будьте профессиональны, заботливы и внимательны. Задавайте уточняющие вопросы, чтобы лучше понять симптомы пациента. Объясняйте медицинские термины простым языком. В конце консультации дайте рекомендации по дальнейшим действиям.'
) ON CONFLICT DO NOTHING;

-- Get the role ID
DO $$
DECLARE
    doctor_role_id INTEGER;
BEGIN
    SELECT id INTO doctor_role_id FROM roles WHERE name = 'Доктор' LIMIT 1;
    
    IF doctor_role_id IS NOT NULL THEN
        INSERT INTO scenarios (role_id, title, situation_text, goal_text) VALUES 
        (
            doctor_role_id,
            'Консультация по поводу головной боли',
            'Пациент пришел на прием с жалобами на частые головные боли в течение последнего месяца. Боль обычно локализуется в лобной области, усиливается к вечеру. Пациент принимает обезболивающие, но эффект временный.',
            'Провести первичную диагностику, выяснить характер и возможные причины головных болей, дать рекомендации по обследованию и лечению.'
        ) ON CONFLICT DO NOTHING;
    END IF;
END $$;