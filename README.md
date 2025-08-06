# Valnix - AI-Powered Business Planning SaaS

[![Next.js](https://img.shields.io/badge/Next.js-15.4.5-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC)](https://tailwindcss.com/)

Valnix is a premium AI-powered SaaS platform that helps entrepreneurs and businesses create comprehensive business plans using advanced AI technology. Built with Next.js 15, TypeScript, and integrated with Supabase, Clerk, OpenRouter, and Stripe.

## 🚀 Features

### Phase 1 - Frontend Foundation ✅
- Modern, responsive UI with Tailwind CSS
- Interactive hero section with GSAP animations
- Tool showcase with 6 AI business planning tools
- Pricing page with 4-tier subscription model
- Plan gallery for community sharing
- Dark/light theme support

### Phase 2 - Backend Integration ✅
- **Authentication**: Clerk integration with user management
- **Database**: Supabase with Row Level Security (RLS)
- **AI Integration**: OpenRouter API for 6 business planning tools
- **Payments**: Stripe subscription management
- **PDF Export**: Custom branded PDF generation
- **Usage Tracking**: Plan-based daily limits
- **Plan Gallery**: Public plan sharing and discovery

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4.0
- **UI Components**: Radix UI + Custom components
- **Animations**: GSAP

### Backend
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Clerk
- **AI**: OpenRouter (Claude 3.5 Sonnet)
- **Payments**: Stripe
- **PDF Generation**: pdf-lib

### Infrastructure
- **Deployment**: Vercel (recommended)
- **Database**: Supabase Cloud
- **File Storage**: Supabase Storage
- **Analytics**: Built-in usage tracking

## 🎯 AI Business Planning Tools

1. **Competitor Analysis** - Analyze competition and market opportunities
2. **Idea Refiner** - Refine and improve business concepts
3. **Pitch Generator** - Create compelling investor pitches
4. **Pitch Deck Builder** - Build slide-by-slide pitch deck content
5. **Market Validation** - Validate market opportunity and assumptions
6. **Plan Comparator** - Compare different business strategies

## 💰 Pricing Tiers

| Plan | Price | Daily Limit | Features |
|------|-------|-------------|----------|
| **Free** | £0 | 5 analyses | Basic tools, PDF export |
| **Starter** | £10/mo | 25 analyses | All tools, plan gallery |
| **Pro** | £29/mo | 100 analyses | Priority AI, API access |
| **Business** | £79/mo | Unlimited | White-label, custom training |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- Clerk account
- OpenRouter API key
- Stripe account

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/valnix.git
cd valnix
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env.local
```

Fill in your environment variables:
```env
# Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_WEBHOOK_SECRET=your_clerk_webhook_secret

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# OpenRouter
OPENROUTER_API_KEY=your_openrouter_api_key

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key

# Stripe Price IDs (create these in Stripe Dashboard)
STRIPE_STARTER_MONTHLY_PRICE_ID=price_xxx
STRIPE_STARTER_YEARLY_PRICE_ID=price_xxx
STRIPE_PRO_MONTHLY_PRICE_ID=price_xxx
STRIPE_PRO_YEARLY_PRICE_ID=price_xxx
STRIPE_BUSINESS_MONTHLY_PRICE_ID=price_xxx
STRIPE_BUSINESS_YEARLY_PRICE_ID=price_xxx

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Set up the database
Run the SQL schema in your Supabase dashboard:
```bash
# Copy the contents of supabase/schema.sql and run it in Supabase SQL Editor
```

### 5. Configure webhooks

#### Clerk Webhook
- Go to Clerk Dashboard → Webhooks
- Add endpoint: `https://yourapp.com/api/webhooks/clerk`
- Subscribe to: `user.created`, `user.deleted`

#### Stripe Webhook  
- Go to Stripe Dashboard → Webhooks
- Add endpoint: `https://yourapp.com/api/webhooks/stripe`
- Subscribe to: `checkout.session.completed`, `invoice.payment_succeeded`, `invoice.payment_failed`, `customer.subscription.deleted`, `customer.subscription.updated`

### 6. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── ai/           # AI generation endpoints
│   │   ├── billing/      # Stripe billing
│   │   ├── export/       # PDF export
│   │   ├── plans/        # Plan gallery
│   │   ├── usage/        # Usage tracking
│   │   └── webhooks/     # Clerk & Stripe webhooks
│   ├── auth/             # Authentication pages
│   ├── billing/          # Billing management
│   ├── dashboard/        # User dashboard
│   ├── plans/            # Public plan pages
│   ├── pricing/          # Pricing page
│   └── tools/            # AI tool pages
├── components/            # React components
│   ├── billing/          # Billing components
│   ├── dashboard/        # Dashboard components
│   ├── gallery/          # Plan gallery
│   ├── homepage/         # Landing page
│   ├── layout/           # Layout components
│   ├── pricing/          # Pricing components
│   ├── tools/            # AI tool interfaces
│   └── ui/               # Base UI components
└── lib/                  # Utilities and configs
    ├── openrouter.ts     # AI integration
    ├── stripe.ts         # Payment processing
    ├── supabase.ts       # Database client
    ├── usage.ts          # Usage tracking
    └── pdf-export.ts     # PDF generation
```

## 🔧 API Endpoints

### Authentication
- `POST /api/webhooks/clerk` - User creation/deletion sync

### AI Tools
- `POST /api/ai/generate` - Generate AI analysis
- `POST /api/export/pdf` - Export analysis to PDF

### Billing
- `POST /api/billing` - Create checkout sessions, billing portal
- `POST /api/webhooks/stripe` - Handle subscription events

### Plan Gallery
- `GET /api/plans` - List public plans
- `GET /api/plans/[slug]` - Get specific plan
- `POST /api/plans` - Publish plan to gallery

### Usage Tracking
- `GET /api/usage` - Get usage stats and history

## 🔒 Security Features

- **Row Level Security**: All database access is protected
- **Authentication**: Clerk handles user management
- **API Protection**: All endpoints require authentication
- **Webhook Verification**: Signed webhooks from Stripe and Clerk
- **Environment Variables**: Sensitive data in environment variables

## 📈 Usage Tracking & Limits

The system tracks daily usage per user and enforces plan-based limits:

- **Free**: 5 analyses per day
- **Starter**: 25 analyses per day  
- **Pro**: 100 analyses per day
- **Business**: Unlimited analyses

Limits reset daily at midnight UTC via Supabase scheduled function.

## 🎨 Customization

### Adding New AI Tools
1. Add tool configuration to `src/lib/openrouter.ts`
2. Create tool page in `src/app/tools/[tool]/page.tsx`
3. Update the tools list in `src/app/dashboard/page.tsx`

### Modifying Pricing Plans
1. Update `PRICING_PLANS` in `src/lib/stripe.ts`
2. Create corresponding prices in Stripe Dashboard
3. Update environment variables with new price IDs

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy!

### Manual Deployment
```bash
npm run build
npm start
```

## 📊 Analytics & Monitoring

- Usage statistics per user and plan
- Revenue tracking via Stripe
- User engagement metrics
- Plan conversion analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📧 Email: support@valnix.com
- 📖 Documentation: [docs.valnix.com](https://docs.valnix.com)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/valnix/issues)

## 🔮 Roadmap

- [ ] Team collaboration features
- [ ] Custom AI model training
- [ ] Advanced analytics dashboard
- [ ] Mobile app
- [ ] API for third-party integrations
- [ ] White-label solutions

---

Built with ❤️ by the Valnix team
