import { sql } from '@vercel/postgres';
import 'dotenv/config';

// Database connection helper
export async function getConnection() {
  try {
    // Test connection
    await sql`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database connection error:', error);
    return false;
  }
}

// Session operations
export async function getSessionByToken(token: string) {
  const result = await sql`
    SELECT 
      s.*,
      sc.title as scenario_title,
      sc.situation_text,
      sc.goal_text,
      r.name as role_name,
      r.image_url,
      r.system_prompt
    FROM sessions s
    JOIN scenarios sc ON s.scenario_id = sc.id
    JOIN roles r ON sc.role_id = r.id
    WHERE s.token = ${token}
  `;
  
  return result.rows[0] || null;
}

export async function createSession(token: string, scenarioId: number) {
  const result = await sql`
    INSERT INTO sessions (token, scenario_id, created_at)
    VALUES (${token}, ${scenarioId}, NOW())
    RETURNING *
  `;
  
  return result.rows[0];
}

// Message operations
export async function getMessagesBySessionId(sessionId: number) {
  const result = await sql`
    SELECT * FROM messages 
    WHERE session_id = ${sessionId} 
    ORDER BY created_at ASC
  `;
  
  return result.rows;
}

export async function createMessage(
  sessionId: number, 
  role: 'user' | 'assistant' | 'system', 
  content: string
) {
  const result = await sql`
    INSERT INTO messages (session_id, role, content, created_at)
    VALUES (${sessionId}, ${role}, ${content}, NOW())
    RETURNING *
  `;
  
  return result.rows[0];
}

// Role and Scenario operations
export async function getDefaultRole() {
  const result = await sql`
    SELECT * FROM roles 
    WHERE name = 'Доктор' 
    LIMIT 1
  `;
  
  return result.rows[0] || null;
}

export async function getDefaultScenario() {
  const result = await sql`
    SELECT sc.*, r.* 
    FROM scenarios sc
    JOIN roles r ON sc.role_id = r.id
    WHERE r.name = 'Доктор'
    LIMIT 1
  `;
  
  return result.rows[0] || null;
}