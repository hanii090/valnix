export type PlanTemplate = {
  id: string
  title: string
  category: string
  summary: string
  createdAt: string
  href: string
  featured?: boolean
}

export const PLAN_TEMPLATES: PlanTemplate[] = [
  {
    id: 'saas-marketing-platform',
    title: 'SaaS Marketing Platform',
    category: 'Technology',
    summary: 'AI-powered marketing automation platform for SMBs with acquisition strategy and growth projections.',
    createdAt: '2024-01-15',
    href: '/templates/saas-marketing-platform',
    featured: true
  },
  {
    id: 'sustainable-fashion',
    title: 'Sustainable Fashion E-commerce',
    category: 'E-commerce',
    summary: 'Eco-friendly D2C brand with sustainability strategy and 5-year projections.',
    createdAt: '2024-01-20',
    href: '/templates/sustainable-fashion',
    featured: true
  },
  {
    id: 'telemedicine-platform',
    title: 'Telemedicine Consultation Platform',
    category: 'Healthcare',
    summary: 'Virtual healthcare platform with regulatory analysis and scaling strategy.',
    createdAt: '2024-01-25',
    href: '/templates/telemedicine-platform',
    featured: true
  }
]
