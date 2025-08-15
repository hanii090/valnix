# Valnix Project Restructuring Plan

## Current Issues
1. Mixed concerns in folder structure
2. AI calls scattered throughout the codebase
3. Unclear separation of features and responsibilities
4. Components and pages tightly coupled
5. Lack of clear service layer separation

## Proposed New Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Auth related routes (grouped)
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   └── auth/
│   ├── (dashboard)/       # Dashboard related routes (grouped)
│   │   ├── dashboard/
│   │   ├── tools/
│   │   └── templates/
│   ├── (marketing)/       # Marketing pages (grouped)
│   │   ├── about/
│   │   ├── pricing/
│   │   ├── blog/
│   │   └── plan-gallery/
│   └── (legal)/          # Legal pages (grouped)
│       ├── privacy/
│       ├── terms/
│       └── support/
│
├── components/           # Reusable UI components
│   ├── ui/              # Basic UI components (from shadcn)
│   ├── layout/          # Layout components
│   ├── features/        # Feature-specific components
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── tools/
│   │   └── marketing/
│   └── shared/          # Shared components across features
│
├── lib/                 # Core utilities and configurations
│   ├── config/          # Configuration files
│   │   ├── constants.ts
│   │   ├── env.ts
│   │   └── site.ts
│   ├── utils/           # Utility functions
│   └── types/           # TypeScript types/interfaces
│
├── services/            # Service layer
│   ├── ai/             # AI service implementations
│   │   ├── openrouter.ts
│   │   ├── types.ts
│   │   └── prompts/    # AI prompt templates
│   ├── analytics/       # Analytics services
│   ├── auth/           # Auth services
│   ├── billing/        # Billing (Clerk Billing integration)
│   └── storage/        # Storage services
│
├── hooks/              # Custom React hooks
│   ├── useAI.ts
│   ├── useAuth.ts
│   ├── useBilling.ts
│   └── useAnalytics.ts
│
└── styles/            # Global styles
    ├── globals.css
    └── animations/    # GSAP animations
```

## Key Changes

### 1. Route Groups
- Use Next.js route groups to organize related pages
- Separate auth, dashboard, and marketing pages
- Each group has its own layout if needed

### 2. Feature-based Components
- Organize components by feature instead of type
- Common components shared across features
- UI components separate from business logic

### 3. AI Integration
- Move all AI-related code to dedicated service
- Separate providers and prompts
- Centralize AI configurations

### 4. Service Layer
- Clear separation of external services
- Each service has its own configuration
- Better error handling and retry logic

### 5. Type Organization
- Centralize type definitions
- Share types across features
- Better TypeScript integration

## Implementation Steps

1. Create new directory structure
2. Move components to appropriate locations
3. Update imports across the project
4. Refactor AI integration
5. Update build configuration
6. Test all features
7. Update documentation

## Best Practices

1. **Component Organization**
   - One component per file
   - Co-locate related components
   - Keep components small and focused

2. **AI Integration**
   - Abstract AI providers
   - Cache responses
   - Handle errors gracefully

3. **Code Style**
   - Consistent naming conventions
   - Clear file organization
   - Proper TypeScript usage

4. **Performance**
   - Lazy load components
   - Optimize AI calls
   - Implement proper caching

## Migration Notes

- Take incremental approach
- Test each step thoroughly
- Keep backup of original files
- Update documentation as you go

This restructuring will improve:
- Code organization
- Maintainability
- Scalability
- Developer experience
- Feature isolation
- Testing capability
