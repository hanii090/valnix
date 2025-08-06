import { useState, useMemo, useCallback } from 'react'

export interface SearchableItem {
  id: string
  title: string
  description?: string
  category?: string
  tags?: string[]
  content?: string
  createdAt?: string | number
  searchScore?: number
  [key: string]: string | number | string[] | undefined
}

interface UseSearchAndFilterOptions {
  items: SearchableItem[]
  searchFields?: (keyof SearchableItem)[]
  defaultCategory?: string
  fuzzySearch?: boolean
}

export function useSearchAndFilter({
  items,
  searchFields = ['title', 'description', 'content'],
  defaultCategory = 'all',
  fuzzySearch = true
}: UseSearchAndFilterOptions) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(defaultCategory)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<'relevance' | 'title' | 'category' | 'recent'>('relevance')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  // Extract all unique categories and tags
  const categories = useMemo(() => {
    const cats = new Set(items.map(item => item.category).filter(Boolean))
    return ['all', ...Array.from(cats)]
  }, [items])

  const tags = useMemo(() => {
    const allTags = new Set<string>()
    items.forEach(item => {
      if (item.tags) {
        item.tags.forEach(tag => allTags.add(tag))
      }
    })
    return Array.from(allTags)
  }, [items])

  // Fuzzy search function
  const fuzzyMatch = useCallback((text: string, query: string): number => {
    if (!query) return 1
    
    const lowerText = text.toLowerCase()
    const lowerQuery = query.toLowerCase()
    
    // Exact match gets highest score
    if (lowerText.includes(lowerQuery)) {
      return 0.9
    }
    
    // Character-by-character fuzzy matching
    let score = 0
    let queryIndex = 0
    
    for (let i = 0; i < lowerText.length && queryIndex < lowerQuery.length; i++) {
      if (lowerText[i] === lowerQuery[queryIndex]) {
        score += 1
        queryIndex++
      }
    }
    
    return queryIndex === lowerQuery.length ? score / lowerQuery.length * 0.7 : 0
  }, [])

  // Search function
  const searchItems = useCallback((query: string, itemsToSearch: SearchableItem[]) => {
    if (!query.trim()) return itemsToSearch

    return itemsToSearch.map(item => {
      let maxScore = 0
      
      searchFields.forEach(field => {
        const fieldValue = item[field]
        if (typeof fieldValue === 'string') {
          const score = fuzzySearch 
            ? fuzzyMatch(fieldValue, query)
            : fieldValue.toLowerCase().includes(query.toLowerCase()) ? 1 : 0
          maxScore = Math.max(maxScore, score)
        }
      })

      return { ...item, searchScore: maxScore }
    }).filter(item => item.searchScore > 0)
  }, [searchFields, fuzzySearch, fuzzyMatch])

  // Filter and search results
  const filteredAndSearchedItems = useMemo(() => {
    let result = items

    // Apply category filter
    if (selectedCategory !== 'all') {
      result = result.filter(item => item.category === selectedCategory)
    }

    // Apply tag filters
    if (selectedTags.length > 0) {
      result = result.filter(item => 
        item.tags && selectedTags.every(tag => item.tags!.includes(tag))
      )
    }

    // Apply search
    if (searchQuery.trim()) {
      result = searchItems(searchQuery, result)
    } else {
      // Add default search score for sorting
      result = result.map(item => ({ ...item, searchScore: 1 }))
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0

      switch (sortBy) {
        case 'relevance':
          comparison = (b.searchScore || 0) - (a.searchScore || 0)
          break
        case 'title':
          comparison = a.title.localeCompare(b.title)
          break
        case 'category':
          comparison = (a.category || '').localeCompare(b.category || '')
          break
        case 'recent':
          // Assume items have a createdAt or similar field
          const aTime = a.createdAt || a.id
          const bTime = b.createdAt || b.id
          comparison = String(bTime).localeCompare(String(aTime))
          break
      }

      return sortOrder === 'desc' ? -comparison : comparison
    })

    return result
  }, [items, selectedCategory, selectedTags, searchQuery, sortBy, sortOrder, searchItems])

  // Helper functions
  const toggleTag = useCallback((tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }, [])

  const clearFilters = useCallback(() => {
    setSearchQuery('')
    setSelectedCategory(defaultCategory)
    setSelectedTags([])
    setSortBy('relevance')
    setSortOrder('asc')
  }, [defaultCategory])

  const hasActiveFilters = useMemo(() => {
    return searchQuery.trim() !== '' || 
           selectedCategory !== defaultCategory || 
           selectedTags.length > 0
  }, [searchQuery, selectedCategory, selectedTags, defaultCategory])

  return {
    // Results
    filteredItems: filteredAndSearchedItems,
    
    // Search state
    searchQuery,
    setSearchQuery,
    
    // Category state
    categories,
    selectedCategory,
    setSelectedCategory,
    
    // Tag state
    tags,
    selectedTags,
    toggleTag,
    setSelectedTags,
    
    // Sort state
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    
    // Utility functions
    clearFilters,
    hasActiveFilters,
    
    // Stats
    totalItems: items.length,
    filteredCount: filteredAndSearchedItems.length
  }
}
