import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import fs from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'
import { supabase } from '@/lib/supabase'
import type { Metadata } from 'next'

type Post = {
  slug: string
  title: string
  description?: string
  category?: string
  date: string
  author?: string
}

const BLOG_DIR = path.join(process.cwd(), 'src', 'content', 'blog')

async function getMdxPosts(): Promise<Post[]> {
  try {
    const files = await fs.readdir(BLOG_DIR)
    const posts: Post[] = []
    for (const file of files) {
      if (!file.endsWith('.mdx')) continue
      const slug = file.replace(/\.mdx$/, '')
      const content = await fs.readFile(path.join(BLOG_DIR, file), 'utf8')
      const { data } = matter(content)
      posts.push({
        slug,
        title: data.title || slug,
        description: data.description || '',
        category: data.category || 'Article',
        date: data.date || new Date().toISOString(),
        author: data.author || 'Valnix Team',
      })
    }
    return posts.sort((a, b) => +new Date(b.date) - +new Date(a.date))
  } catch {
    return []
  }
}

async function getCmsPosts(): Promise<Post[]> {
  try {
    type Row = {
      slug: string
      title: string
      description?: string
      category?: string
      published_at?: string
      created_at?: string
      author?: string
    }
    const { data, error } = await supabase
      .from('blog_posts')
      .select('slug, title, description, category, published_at, created_at, author')
      .order('published_at', { ascending: false })
      .limit(24)
    if (error || !data) return []
    return (data as Row[]).map((p) => ({
      slug: p.slug,
      title: p.title,
      description: p.description ?? '',
      category: p.category || 'Article',
      date: p.published_at || p.created_at || new Date().toISOString(),
      author: p.author || 'Valnix Team'
    }))
  } catch {
    return []
  }
}

export default async function BlogPage() {
  const [mdx, cms] = await Promise.all([getMdxPosts(), getCmsPosts()])
  // De-duplicate by slug preferring CMS
  const map = new Map<string, Post>()
  for (const p of [...mdx, ...cms]) map.set(p.slug, p)
  const posts = Array.from(map.values()).sort((a, b) => +new Date(b.date) - +new Date(a.date))
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Valnix Blog</h1>
          <p className="text-muted-foreground">Insights, strategies, and guides for founders.</p>
        </div>
        {posts.length === 0 ? (
          <Card className="p-8 text-center">No posts yet.</Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`}>
                <Card className="p-6 h-full hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <Badge variant="secondary">{post.category}</Badge>
                    <span className="text-xs text-muted-foreground">{new Date(post.date).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{post.title}</h3>
                  {post.description && (
                    <p className="text-sm text-muted-foreground line-clamp-3">{post.description}</p>
                  )}
                  <div className="mt-4 text-xs text-muted-foreground">By {post.author}</div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export const metadata: Metadata = {
  title: 'Blog | Valnix',
  description: 'Insights, strategies, and guides for founders using AI to build better businesses.',
  openGraph: {
    title: 'Valnix Blog',
    description: 'Insights, strategies, and guides for founders.',
    url: (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000') + '/blog',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Valnix Blog',
    description: 'Insights, strategies, and guides for founders.'
  }
}
