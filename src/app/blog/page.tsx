import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Book, ExternalLink, Clock, User } from 'lucide-react'
import Link from 'next/link'

export default function BlogPage() {
  const blogPosts = [
    {
      id: 1,
      title: "The Complete Guide to AI-Powered Business Planning",
      excerpt: "Learn how artificial intelligence is transforming the way entrepreneurs create business plans and validate their ideas.",
      category: "AI & Business",
      readTime: "8 min read",
      date: "December 15, 2024",
      author: "Sarah Chen",
      featured: true
    },
    {
      id: 2,
      title: "5 Common Mistakes in Business Plan Financial Projections",
      excerpt: "Avoid these critical errors that could hurt your chances of securing funding from investors.",
      category: "Finance",
      readTime: "6 min read",
      date: "December 10, 2024",
      author: "Michael Rodriguez",
      featured: true
    },
    {
      id: 3,
      title: "How to Validate Your Business Idea in 30 Days",
      excerpt: "A step-by-step framework for testing your business concept before investing time and money.",
      category: "Validation",
      readTime: "10 min read",
      date: "December 5, 2024",
      author: "Emily Johnson",
      featured: true
    },
    {
      id: 4,
      title: "The Psychology of Investor Pitch Presentations",
      excerpt: "Understanding what investors really want to see in your pitch deck and how to deliver it effectively.",
      category: "Fundraising",
      readTime: "7 min read",
      date: "November 28, 2024",
      author: "David Kim"
    },
    {
      id: 5,
      title: "Market Research Made Simple: Tools and Techniques",
      excerpt: "Practical approaches to understanding your target market and competitive landscape.",
      category: "Research",
      readTime: "9 min read",
      date: "November 20, 2024",
      author: "Sarah Chen"
    },
    {
      id: 6,
      title: "Building a Sustainable Business Model in 2024",
      excerpt: "Key strategies for creating a business that can weather economic uncertainty and scale effectively.",
      category: "Strategy",
      readTime: "12 min read",
      date: "November 15, 2024",
      author: "Michael Rodriguez"
    }
  ]

  const categories = ["All", "AI & Business", "Finance", "Validation", "Fundraising", "Research", "Strategy"]

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              The Valnix <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">Blog</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Insights, tips, and strategies for building successful businesses. 
              Learn from industry experts and successful entrepreneurs.
            </p>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2 justify-center mb-12">
            {categories.map((category) => (
              <Button
                key={category}
                variant={category === "All" ? "default" : "outline"}
                size="sm"
                className="capitalize"
              >
                {category}
              </Button>
            ))}
          </div>

          {/* Featured Posts */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-foreground mb-8">Featured Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogPosts.filter(post => post.featured).map((post) => (
                <Card key={post.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <Badge variant="secondary" className="bg-brand/10 text-brand border-brand/20">
                        {post.category}
                      </Badge>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Clock className="w-3 h-3 mr-1" />
                        {post.readTime}
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-foreground line-clamp-2 leading-tight">
                      {post.title}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <div className="flex items-center text-xs text-muted-foreground">
                        <User className="w-3 h-3 mr-1" />
                        {post.author}
                      </div>
                      <span className="text-xs text-muted-foreground">{post.date}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* All Posts */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-foreground mb-8">All Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {blogPosts.map((post) => (
                <Card key={post.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="text-xs">
                        {post.category}
                      </Badge>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Clock className="w-3 h-3 mr-1" />
                        {post.readTime}
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-foreground line-clamp-2">
                      {post.title}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm line-clamp-2">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{post.author}</span>
                      <span>{post.date}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Newsletter Signup */}
          <Card className="p-12 text-center bg-gradient-to-r from-brand/5 to-brand-light/5">
            <Book className="w-12 h-12 text-brand mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-4">Stay Updated</h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Get the latest business building tips, AI insights, and startup stories 
              delivered to your inbox every week.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
              <Button>
                Subscribe
              </Button>
            </div>
          </Card>

          {/* Coming Soon Notice */}
          <div className="text-center mt-12">
            <Card className="p-8 bg-yellow-50 border-yellow-200">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">Coming Soon!</h3>
              <p className="text-yellow-700">
                Our blog is currently under development. These articles will be available soon. 
                <Link href="/dashboard" className="text-yellow-800 underline ml-1">
                  Start building your business plan today
                </Link>
              </p>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
