# Valnix AI SaaS - GitHub Copilot Instructions

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## Project Overview
You're building the frontend UI of **Valnix**, a dark-mode AI SaaS for business founders. This is Phase 1 focusing on frontend development only.

## Design System
- **Colors**: Dark UI with warm orange-yellow gradient accent (#F7A400, #FFCC70, #0C0C0F)
- **Font**: Figtree only
- **Framework**: Next.js with App Router, TypeScript
- **Styling**: TailwindCSS with custom config
- **Components**: Shadcn/UI components
- **Animations**: GSAP for smooth interactions
- **Auth**: Clerk (setup now, logic in Phase 2)

## File Structure Guidelines
Follow this exact structure:
```
/app
  /dashboard (protected)
  /pricing
  /plan-gallery
  /auth
  layout.tsx
  page.tsx (homepage)

/components
  ui/ (Shadcn components)
  layout/ (Navbar, Footer, Sidebar)
  dashboard/ (ToolCards, StatsCards, AnalysisItem)
  pricing/ (PricingTable, PlanToggle, FAQ)
  homepage/ (Hero, ToolShowcase, Testimonials, CTA)
  gallery/ (PlanGalleryItem, FilterBar, SearchBox)
  tools/ (ToolForm, MarkdownRenderer, FollowUpBox, PDFExportButton)

/lib
  gsap/ (animation utilities)
  utils/ (helper functions)
  constants.ts (plan limits, colors, tool descriptions)
```

## Design Inspiration
Take layout, spacing, and card animation ideas from:
- linear.app
- notion.so
- framer.com
- finlens.app

## Component Guidelines
- Use mobile-first responsive design
- Dark theme as primary
- All components should be reusable
- Use proper TypeScript types
- Include GSAP animations for major UI elements
- Follow the brand color system

## Styling Rules
- Use `bg-brand-dark`, `text-white` for base dark UI
- Use `bg-gradient-ring`, `text-brand` for accents
- Prefer `text-balance`, `leading-tight`, `rounded-2xl`, `shadow-md`
- Always use Figtree font family

## Animation Guidelines
- Hero section fade-in
- Cards slide-in or scale-in
- Sidebar slide on mobile
- Testimonials carousel loop
- Use stagger animations for card grids

## Auth Setup
- Use Clerk hooks: `auth`, `SignedIn`, `SignedOut`, `SignInButton`
- Protected routes: `/dashboard`, `/tools/*`
- Setup provider in layout.tsx

## Important Notes
- This is frontend-only Phase 1 - no backend logic yet
- Focus on UI/UX and component structure
- All data should be mocked for now
- Prepare structure for Phase 2 backend integration
