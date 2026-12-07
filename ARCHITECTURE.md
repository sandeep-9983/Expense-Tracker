# Architecture Document: Personal Expense Tracker

## System Overview
A full-stack personal finance application with a React frontend and Supabase backend, following a clean architecture pattern with clear separation of concerns.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client (Browser)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  React App   │  │  React Router │  │  State Management    │  │
│  │  (Vite)      │◄─┤  (Routing)   │  │  (Context + Hooks)   │  │
│  └──────┬───────┘  └──────────────┘  └──────────────────────┘  │
│         │                                                        │
│         ▼                                                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ UI Components│  │  Forms/Valid │  │  Charts (Recharts)   │  │
│  │  (Tailwind)  │  │  (RHF + Zod) │  │                      │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────┬───────────────────────────────────────┘
                          │ HTTPS / WebSocket
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Supabase Backend                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   Auth       │  │  PostgreSQL  │  │  Realtime            │  │
│  │  (GoTrue)    │  │  (Database)  │  │  (Subscriptions)     │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│         │                │                      │               │
│         ▼                ▼                      ▼               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Row Level Security (RLS)                    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Layer Structure
```
src/
├── presentation/          # Components (UI, Layout, Pages)
│   ├── components/
│   │   ├── ui/           # Atomic components (Button, Input, etc.)
│   │   ├── layout/       # Layout components (Sidebar, Header)
│   │   ├── forms/        # Form components
│   │   └── charts/       # Chart components
│   └── pages/            # Page components (route-level)
├── application/           # Business logic
│   ├── hooks/            # Custom React hooks
│   ├── context/          # React Context providers
│   └── services/         # API service layer
├── domain/               # Core domain
│   ├── types/            # TypeScript interfaces
│   └── utils/            # Pure utility functions
└── infrastructure/       # External integrations
    └── lib/              # Supabase client, config
```

### State Management Strategy
- **Server State**: TanStack Query (React Query) for data fetching, caching, mutations
- **Client State**: React Context + useReducer for global UI state (theme, sidebar)
- **Form State**: React Hook Form for form handling
- **URL State**: React Router for navigation state

### Component Patterns
1. **Compound Components**: Card, CardHeader, CardContent, CardFooter
2. **Render Props / Slots**: Flexible component composition
3. **Forward Ref**: For DOM access in UI primitives
4. **Controlled/Uncontrolled**: Forms support both patterns

### Data Flow
```
User Action → Component → Hook/Service → Supabase → Database
                ▲                                    │
                │         Real-time Subscription     │
                └────────────────────────────────────┘
```

## Backend Architecture (Supabase)

### Authentication
- **Provider**: Supabase Auth (GoTrue)
- **Methods**: Email/password, OAuth (Google, GitHub)
- **Session**: JWT tokens with automatic refresh
- **Security**: Email confirmation, password strength, rate limiting

### Database Design
- **Primary**: PostgreSQL 15+
- **Extensions**: uuid-ossp, pgcrypto, pg_trgm
- **Access**: Row Level Security (RLS) on all tables
- **API**: Auto-generated REST + GraphQL + Realtime

### Row Level Security Policies
```sql
-- Example: Users can only access their own data
CREATE POLICY "Users can view own expenses" ON expenses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own expenses" ON expenses
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

### Realtime Subscriptions
- Expense/Income changes → Update dashboard summaries
- Budget progress → Trigger notifications
- Savings goals → Update progress bars

## API Layer Design

### Service Pattern
```typescript
// services/expenseService.ts
export const expenseService = {
  async list(params: ListParams): Promise<Expense[]> { ... },
  async get(id: string): Promise<Expense> { ... },
  async create(data: CreateExpenseDto): Promise<Expense> { ... },
  async update(id: string, data: UpdateExpenseDto): Promise<Expense> { ... },
  async delete(id: string): Promise<void> { ... },
  subscribe(callback: (payload: RealtimePayload) => void): RealtimeChannel { ... }
};
```

### Error Handling
- Standardized error types with codes
- Toast notifications for user-facing errors
- Retry logic for network failures
- Optimistic updates with rollback

## Security Considerations

### Frontend
- Content Security Policy headers
- XSS prevention via React's built-in escaping
- Secure cookie storage for auth tokens
- Input validation on all forms

### Backend
- RLS policies on every table
- JWT verification on all API calls
- Rate limiting on auth endpoints
- Audit logging for sensitive operations

### Data Protection
- Encryption at rest (Supabase managed)
- TLS 1.3 in transit
- PII minimization
- GDPR-compliant data deletion

## Performance Strategy

### Frontend
- Code splitting by route (React.lazy + Suspense)
- Memoization for expensive computations
- Virtual scrolling for large lists
- Image optimization (WebP, lazy loading)
- Bundle analysis and tree shaking

### Backend
- Database indexes on query patterns
- Connection pooling (Supabase managed)
- Query optimization with EXPLAIN ANALYZE
- Caching for aggregated analytics

## Deployment Architecture

### Development
- Vite dev server with HMR
- Local Supabase instance (Docker)
- Environment variables via .env

### Production
- Static hosting (Vercel/Netlify) for frontend
- Supabase cloud for backend
- CDN for static assets
- Edge functions for middleware

## Monitoring & Observability
- Error tracking (Sentry)
- Performance monitoring (Vercel Analytics)
- Database metrics (Supabase Dashboard)
- User analytics (Plausible/GA)

## Scalability Considerations
- Horizontal scaling via Supabase
- Read replicas for analytics queries
- Partitioning for large transaction tables
- Background jobs for report generation