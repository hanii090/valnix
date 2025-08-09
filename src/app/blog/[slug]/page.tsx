import fs from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase'

type Params = Promise<{ slug: string }>

const BLOG_DIR = path.join(process.cwd(), 'src', 'content', 'blog')

async function readMdx(slug: string) {
  try {
    const file = await fs.readFile(path.join(BLOG_DIR, `${slug}.mdx`), 'utf8')
    const { data, content } = matter(file)
    return {
      source: 'mdx' as const,
      slug,
      title: data.title || slug,
      description: data.description || '',
      category: data.category || 'Article',
      date: data.date || new Date().toISOString(),
      author: data.author || 'Valnix Team',
      content,
    }
  } catch {
    return null
  }
}

async function readSupabase(slug: string) {
  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', slug)
      .single()
    if (error || !data) return null
    return {
      source: 'supabase' as const,
      slug,
      title: data.title,
      description: data.description,
      category: data.category || 'Article',
      date: data.published_at || data.created_at,
      author: data.author || 'Valnix Team',
      content: data.content, // expected markdown
    }
  } catch {
    return null
  }
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params
  const mdx = await readMdx(slug)
  const post = mdx || (await readSupabase(slug))
  if (!post) {
    notFound()
  }

  // Basic markdown render for now (MDX/renderer can be added later)
  const html = post.content
    .replace(/\n\n/g, '<br/><br/>')

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Badge variant="secondary">{post.category}</Badge>
            <span className="text-sm text-muted-foreground">{new Date(post.date).toLocaleDateString()}</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-3">{post.title}</h1>
          {post.description && (
            <p className="text-muted-foreground max-w-2xl">{post.description}</p>
          )}
        </div>

        <Card className="p-8">
          <article
            className="prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </Card>
      </div>
    </main>
  )
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const mdx = await readMdx(slug)
  const post = mdx || (await readSupabase(slug))
  if (!post) {
    return {
      title: 'Blog | Valnix',
    }
  }
  const url = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/blog/${slug}`
  return {
    title: `${post.title} | Valnix Blog` ,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: 'article',
      publishedTime: new Date(post.date).toISOString(),
      tags: [post.category],
  images: [`${url}/opengraph-image`],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
  images: [`${url}/opengraph-image`],
    },
  }
}

export async function generateStaticParams() {
  try {
    const files = await fs.readdir(BLOG_DIR)
    return files
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => ({ slug: f.replace(/\.mdx$/, '') }))
  } catch {
    return []
  }
}
