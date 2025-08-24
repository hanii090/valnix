'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp, HelpCircle, ThumbsUp, MessageCircle, Search, Filter } from 'lucide-react'
import { FAQ_ITEMS } from '@/lib/constants'

export function FAQSection() {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set([0]))
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const categories = ['all', ...Array.from(new Set(FAQ_ITEMS.map(item => item.category)))]

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems)
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index)
    } else {
      newOpenItems.add(index)
    }
    setOpenItems(newOpenItems)
  }

  const filteredFAQs = FAQ_ITEMS.filter(item => {
    const matchesSearch = searchQuery === '' || 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setSearchQuery('')
    // Open first item in category for better UX
    const firstItemIndex = FAQ_ITEMS.findIndex(item => 
      category === 'all' || item.category === category
    )
    if (firstItemIndex !== -1) {
      setOpenItems(new Set([firstItemIndex]))
    }
  }

  return (
    <section className="py-24 bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-6 py-3 mb-6 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-full text-sm font-medium text-primary backdrop-blur-sm">
            <HelpCircle className="w-4 h-4" />
            ✨ Frequently Asked Questions
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
            Everything You Need to Know
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Get answers to common questions about Valnix, our AI tools, pricing, and how to get started 
            with your business planning journey.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-12 space-y-6">
          {/* Search Bar */}
          <div className="max-w-md mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search FAQs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card/50 backdrop-blur-sm"
              />
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => {
              const isActive = selectedCategory === category
              const count = category === 'all' 
                ? FAQ_ITEMS.length 
                : FAQ_ITEMS.filter(item => item.category === category).length
              
              return (
                <Badge
                  key={category}
                  variant={isActive ? "secondary" : "outline"}
                  className={`cursor-pointer hover:bg-primary/20 transition-colors px-4 py-2 text-sm font-medium ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary/20 to-primary/10 border-primary/30' 
                      : 'hover:border-primary/30'
                  }`}
                  onClick={() => handleCategoryChange(category)}
                >
                  <Filter className="w-4 h-4 mr-2" />
                  {category === 'all' ? 'All Categories' : category}
                  <span className="ml-2 bg-primary/20 text-primary px-2 py-0.5 rounded-full text-xs">
                    {count}
                  </span>
                </Badge>
              )
            })}
          </div>
        </div>

        {/* FAQ Items */}
        <div className="max-w-4xl mx-auto space-y-4">
          {filteredFAQs.length > 0 ? (
            filteredFAQs.map((item, index) => {
              const isOpen = openItems.has(index)
              return (
                <Card 
                  key={index} 
                  className="border-0 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  <button
                    onClick={() => toggleItem(index)}
                    className="w-full p-6 text-left hover:bg-primary/5 transition-colors duration-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                            {item.category}
                          </Badge>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <ThumbsUp className="w-3 h-3" />
                            {item.helpful}% helpful
                          </div>
                        </div>
                        <h3 className="text-lg font-semibold text-foreground pr-8">
                          {item.question}
                        </h3>
                      </div>
                      <div className="flex-shrink-0 ml-4">
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-primary" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                  </button>
                  
                  {isOpen && (
                    <div className="px-6 pb-6 border-t border-border/20">
                      <div className="pt-4">
                        <p className="text-muted-foreground leading-relaxed mb-4">
                          {item.answer}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <ThumbsUp className="w-4 h-4" />
                              {item.helpful}% found this helpful
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageCircle className="w-4 h-4" />
                              Need more help?
                            </span>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => window.location.href = '/contact'}
                            className="text-primary border-primary/20 hover:bg-primary/10"
                          >
                            Contact Support
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              )
            })
          ) : (
            <Card className="text-center p-12 border-dashed border-2 border-muted/50 bg-muted/10">
              <HelpCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No FAQs Found</h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery 
                  ? `No FAQs match your search for "${searchQuery}"`
                  : selectedCategory !== 'all'
                  ? `No FAQs found in the "${selectedCategory}" category`
                  : 'No FAQs found in the selected category.'
                }
              </p>
              {searchQuery && (
                <Button 
                  variant="outline" 
                  onClick={() => setSearchQuery('')}
                  className="mr-2"
                >
                  Clear Search
                </Button>
              )}
              <Button 
                onClick={() => window.location.href = '/contact'}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0"
              >
                Ask a Question
              </Button>
            </Card>
          )}
        </div>

        {/* Enhanced CTA */}
        <div className="text-center mt-16">
          <Card className="max-w-3xl mx-auto p-10 border-0 bg-gradient-to-r from-primary/10 to-primary/5 backdrop-blur-sm shadow-2xl">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              <MessageCircle className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Still Have Questions?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Can&apos;t find what you&apos;re looking for? Our support team is here to help you get the most out of Valnix.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => window.location.href = '/contact'}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Contact Support
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                onClick={() => window.location.href = '/docs'}
                className="bg-accent/10 backdrop-blur-sm border-accent/20 text-foreground hover:bg-accent/20 hover:border-accent/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <HelpCircle className="w-5 h-5 mr-2" />
                View Documentation
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}
