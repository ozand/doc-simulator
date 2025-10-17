# Doc Simulator

AI-powered conversation simulator for medical training built with Next.js and Vercel AI SDK.

## Features

- 🤖 AI-powered chat conversations using OpenAI
- 🏥 Medical role-playing scenarios
- 🔗 Unique token-based session management
- 💾 Persistent conversation history
- 🚀 Edge runtime for optimal performance
- 📊 Rate limiting for API protection

## Tech Stack

- **Frontend**: Next.js 15 with App Router
- **AI**: Vercel AI SDK with OpenAI
- **Database**: Vercel Postgres (Neon)
- **Rate Limiting**: Memory-based (development) / Upstash Redis (production)
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd doc_simulator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:
```env
OPENAI_API_KEY=your_openai_api_key_here
POSTGRES_URL=postgresql://neondb_owner:your_password@ep-xxx-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
```

4. Set up the database:
```bash
npm run setup-db
```

5. Test database connection:
```bash
npm run test-db
```

6. Generate a test token:
```bash
npm run generate-token
```

7. Run the development server:
```bash
npm run dev
```

Open the generated URL (e.g., [http://localhost:3000/s/your-token](http://localhost:3000/s/your-token)) in your browser.

## Usage

1. Generate a unique token:
   ```bash
   npm run generate-token
   ```

2. Access the simulation via the generated URL (e.g., `/s/[token]`)

3. Review the situation and goal in the left panel

4. Click "Начать диалог" to start the conversation with the AI doctor

5. All messages are automatically saved to the database for later analysis

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test-db` - Test database connection
- `npm run setup-db` - Create database tables and initial data
- `npm run generate-token` - Generate a new session token

## Project Structure

```
doc_simulator/
├── app/
│   ├── (s)/[token]/          # Simulation page
│   ├── api/
│   │   ├── chat/            # Chat API endpoint
│   │   └── session/         # Session management
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── db.ts                # Database utilities
│   └── types.ts             # TypeScript types
├── scripts/
│   └── setup-db.js          # Database initialization
├── init-db.sql              # SQL schema
└── middleware.ts            # Rate limiting
```

## API Endpoints

### GET /api/session?token=[token]
Retrieves session data including scenario and role information.

### POST /api/chat
Handles chat messages with streaming responses. Requires:
- `messages`: Array of chat messages
- `token`: Session token

## Database Schema

- **roles**: AI role definitions (doctor, nurse, etc.)
- **scenarios**: Medical scenarios with situations and goals
- **sessions**: User sessions with unique tokens
- **messages**: Chat history for each session

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set up environment variables in Vercel dashboard
4. Add Vercel Postgres from marketplace
5. Deploy!

### Environment Variables for Production

Make sure to set these in your Vercel project:
- `OPENAI_API_KEY` - Your OpenAI API key
- `POSTGRES_URL` - Your Neon PostgreSQL connection string

### Database Setup

The project uses Neon PostgreSQL. The database schema includes:
- **roles**: AI role definitions (doctor, nurse, etc.)
- **scenarios**: Medical scenarios with situations and goals  
- **sessions**: User sessions with unique tokens
- **messages**: Chat history for each session

Run `npm run setup-db` to create the necessary tables and insert default data.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.