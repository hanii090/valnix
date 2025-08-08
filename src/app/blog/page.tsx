import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import fs from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'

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

export default async function BlogPage() {
  const posts = await getMdxPosts()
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
