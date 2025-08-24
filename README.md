# Valnix - AI-Powered Business Planning Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC)](https://tailwindcss.com/)

> **Valnix** is an AI-powered business planning platform that helps entrepreneurs, startups, and businesses create comprehensive business plans using advanced AI tools and professional templates.

## 🚀 Features

- **6 AI-Powered Tools**: Competitor Analysis, Idea Refiner, Pitch Generator, Pitch Deck Builder, Market Validation, Plan Comparator
- **Professional Templates**: Industry-specific business plan templates
- **Export Options**: PDF, Word, PowerPoint, and Excel export with custom branding
- **Plan Gallery**: Browse and learn from successful business plans
- **Team Collaboration**: Work together on business strategies
- **Analytics Dashboard**: Track your planning progress and success metrics
- **Multi-Platform Support**: Web, mobile-responsive design

## 🏗️ Architecture

- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Backend**: Next.js API routes with Supabase
- **Database**: PostgreSQL with Supabase
- **Authentication**: Clerk
- **AI Services**: OpenRouter, OpenAI, Anthropic
- **Payments**: Stripe
- **Storage**: Supabase Storage
- **Deployment**: Vercel (recommended)

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database
- Supabase account
- Clerk account
- Stripe account
- OpenRouter/OpenAI API key

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/valnix.git
cd valnix
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Configuration

Copy the environment example file and configure your variables:

```bash
cp env.example .env.local
```

Fill in your actual values for:
- Database credentials
- API keys
- Authentication settings
- Payment processing
- External services

### 4. Database Setup

#### Option A: Supabase (Recommended)

1. Create a new Supabase project
2. Run the database schema:

```bash
# Connect to your Supabase database
psql "postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"

# Run the schema
\i db/schema.sql
```

#### Option B: Local PostgreSQL

1. Install PostgreSQL locally
2. Create a new database
3. Run the schema:

```bash
psql -U postgres -d valnix -f db/schema.sql
```

### 5. Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚀 Production Deployment

### Vercel Deployment (Recommended)

1. **Connect Repository**
   ```bash
   vercel --prod
   ```

2. **Configure Environment Variables**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add all variables from `.env.local`

3. **Deploy**
   ```bash
   git push origin main
   ```

### Docker Deployment

1. **Build Image**
   ```bash
   docker build -t valnix .
   ```

2. **Run Container**
   ```bash
   docker run -p 3000:3000 --env-file .env.local valnix
   ```

### Manual Server Deployment

1. **Build Application**
   ```bash
   npm run build
   ```

2. **Start Production Server**
   ```bash
   npm start
   ```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_APP_URL` | Your application URL | Yes |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public key | Yes |
| `CLERK_SECRET_KEY` | Clerk secret key | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `OPENROUTER_API_KEY` | OpenRouter API key | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Yes |

### Database Configuration

The application uses PostgreSQL with the following key tables:
- `users` - User accounts and profiles
- `business_plans` - Business plan documents
- `ai_generations` - AI tool usage history
- `subscription_plans` - Pricing plans
- `user_subscriptions` - User subscription data

### AI Service Configuration

Configure your preferred AI providers in the environment variables:
- **OpenRouter** (recommended for cost-effectiveness)
- **OpenAI** (fallback option)
- **Anthropic** (alternative for specific use cases)

## 📊 Usage

### For Users

1. **Sign Up**: Create an account at `/sign-up`
2. **Choose Tool**: Select from 6 AI-powered business planning tools
3. **Input Details**: Provide your business idea or requirements
4. **Generate Plan**: AI creates comprehensive business plan
5. **Customize**: Edit and refine the generated content
6. **Export**: Download in your preferred format
7. **Share**: Publish to plan gallery or share with team

### For Developers

1. **API Endpoints**: All tools available via `/api/generate`
2. **Webhooks**: Configure webhooks for real-time updates
3. **Customization**: Modify AI prompts and business logic
4. **Integration**: Use our API for custom integrations

## 🧪 Testing

### Run Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:coverage
```

### Test Configuration

- **Unit Tests**: Vitest + React Testing Library
- **E2E Tests**: Playwright
- **API Tests**: Supertest
- **Database Tests**: Test database with transactions

## 📈 Monitoring & Analytics

### Built-in Monitoring

- **Performance**: Next.js built-in performance monitoring
- **Errors**: Error boundary with error reporting
- **Analytics**: User behavior and tool usage tracking
- **Health Checks**: `/api/health` endpoint

### External Monitoring (Optional)

- **Sentry**: Error tracking and performance monitoring
- **PostHog**: Product analytics and user insights
- **Vercel Analytics**: Web vitals and performance metrics

## 🔒 Security

### Security Features

- **Authentication**: Clerk-based secure authentication
- **Authorization**: Role-based access control
- **Rate Limiting**: API rate limiting to prevent abuse
- **Data Encryption**: Encrypted data storage and transmission
- **Input Validation**: Comprehensive input sanitization
- **SQL Injection Protection**: Parameterized queries
- **XSS Protection**: Content Security Policy headers

### Security Best Practices

1. **Environment Variables**: Never commit secrets to version control
2. **API Keys**: Rotate API keys regularly
3. **Database**: Use connection pooling and prepared statements
4. **HTTPS**: Always use HTTPS in production
5. **Updates**: Keep dependencies updated
6. **Audit**: Regular security audits and penetration testing

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Check Supabase credentials
   - Verify database is running
   - Check network connectivity

2. **AI Generation Failures**
   - Verify API key validity
   - Check API rate limits
   - Review error logs

3. **Authentication Issues**
   - Verify Clerk configuration
   - Check redirect URLs
   - Clear browser cookies

4. **Export Failures**
   - Check file permissions
   - Verify storage configuration
   - Review error logs

### Debug Mode

Enable debug mode for detailed logging:

```bash
NEXT_PUBLIC_ENABLE_DEBUG=true npm run dev
```

## 📚 API Documentation

### Core Endpoints

- `POST /api/generate` - Generate business plan content
- `GET /api/plans` - Retrieve user plans
- `POST /api/export` - Export plans in various formats
- `GET /api/health` - Health check endpoint

### Authentication

All protected endpoints require valid Clerk authentication tokens.

### Rate Limiting

- **Free Plan**: 5 requests per day
- **Starter Plan**: 25 requests per day
- **Pro Plan**: 100 requests per day
- **Business Plan**: Unlimited requests

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Airbnb configuration
- **Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help

- **Documentation**: [docs.valnix.com](https://docs.valnix.com)
- **Community**: [community.valnix.com](https://community.valnix.com)
- **Email**: support@valnix.com
- **Discord**: [Join our Discord](https://discord.gg/valnix)

### Bug Reports

Please use our [GitHub Issues](https://github.com/yourusername/valnix/issues) for bug reports.

### Feature Requests

We welcome feature requests! Please submit them via GitHub Issues or our community forum.

## 🏆 Production Checklist

Before deploying to production, ensure you have:

### ✅ Infrastructure
- [ ] Production database configured
- [ ] Environment variables set
- [ ] SSL certificates installed
- [ ] CDN configured
- [ ] Backup strategy implemented

### ✅ Security
- [ ] Authentication configured
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] Error handling configured
- [ ] Security headers set

### ✅ Monitoring
- [ ] Error tracking configured
- [ ] Performance monitoring enabled
- [ ] Health checks implemented
- [ ] Logging configured
- [ ] Alerting set up

### ✅ Testing
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] E2E tests passing
- [ ] Load testing completed
- [ ] Security testing completed

### ✅ Documentation
- [ ] API documentation updated
- [ ] User guides created
- [ ] Deployment guide complete
- [ ] Troubleshooting guide ready
- [ ] Support contact information updated

## 🔄 Updates & Maintenance

### Regular Maintenance

- **Weekly**: Review error logs and performance metrics
- **Monthly**: Update dependencies and security patches
- **Quarterly**: Performance optimization and feature updates
- **Annually**: Security audit and infrastructure review

### Update Process

1. **Staging**: Test all changes in staging environment
2. **Backup**: Create database and file backups
3. **Deploy**: Deploy to production during low-traffic hours
4. **Monitor**: Watch for any issues post-deployment
5. **Rollback**: Have rollback plan ready if needed

## 📊 Performance Metrics

### Target Metrics

- **Page Load Time**: < 2 seconds
- **API Response Time**: < 500ms
- **Uptime**: > 99.9%
- **Error Rate**: < 0.1%

### Monitoring Tools

- **Vercel Analytics**: Web vitals and performance
- **Supabase**: Database performance
- **Clerk**: Authentication metrics
- **Stripe**: Payment processing metrics

---

**Built with ❤️ by the Valnix Team**

For more information, visit [valnix.com](https://valnix.com)
