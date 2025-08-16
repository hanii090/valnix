import fs from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase'
import { cache } from 'react'

type Params = Promise<{ slug: string }>

const BLOG_DIR = path.join(process.cwd(), 'src', 'content', 'blog')

const readMdx = cache(async function readMdx(slug: string) {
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
})

const readSupabase = cache(async function readSupabase(slug: string) {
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
})

function buildTOC(markdown: string) {
  const lines = markdown.split(/\n+/)
  const headings: { level: number; text: string; id: string }[] = []
  for (const line of lines) {
    const match = /^(#{1,4})\s+(.+)$/.exec(line.trim())
    if (match) {
  const level = match?.[1]?.length ?? 0
  const text = match?.[2]?.replace(/[`*_]/g, '') ?? ''
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      headings.push({ level, text, id })
    }
  }
  return headings
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params
  const mdx = await readMdx(slug)
  const post = mdx || (await readSupabase(slug))
  if (!post) {
    notFound()
  }

  // Generate TOC and naive HTML conversion (line breaks + anchor ids for headings)
  const toc = buildTOC(post.content)
  const html = post.content
    .split(/\n+/)
  .map((line: string) => {
      const h = /^(#{1,4})\s+(.+)$/.exec(line)
      if (h) {
  const level = h?.[1]?.length ?? 0
        const raw = h[2]
  const id = (raw ?? '').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
        return `<h${level} id="${id}" class="scroll-mt-24">${raw}</h${level}>`
      }
      if (line.trim() === '') return '<br />'
      return `<p>${line}</p>`
    })
    .join('\n')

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

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <Card className="p-8">
              <article
                className="prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </Card>
          </div>
          {toc.length > 0 && (
            <div className="lg:col-span-1 order-first lg:order-last">
              <Card className="p-4 sticky top-24 max-h-[70vh] overflow-auto">
                <h4 className="text-sm font-semibold mb-3">On this page</h4>
                <ul className="space-y-2 text-xs">
                  {toc.map(item => (
                    <li key={item.id} className={`pl-${(item.level-1)*2}`}>
                      <a href={`#${item.id}`} className="hover:text-foreground text-muted-foreground transition-colors block">{item.text}</a>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          )}
        </div>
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
    authors: [{ name: post.author }],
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
    alternates: { canonical: url },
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
