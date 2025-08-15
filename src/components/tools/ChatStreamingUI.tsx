"use client"
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Sparkles, StopCircle, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  pending?: boolean
}

interface ChatStreamingUIProps {
  initialPrompt?: string
  onSend: (prompt: string, appendToken: (token: string) => void, finish: () => void, abortSignal: AbortSignal) => Promise<void>
  placeholder?: string
  className?: string
  generating?: boolean
}

/**
 * Generic Chat-style streaming UI for AI generation replacing step-based loader.
 */
export function ChatStreamingUI({ initialPrompt = '', onSend, placeholder = 'Ask anything about your business...', className = '', generating }: ChatStreamingUIProps) {
  const [messages, setMessages] = useState<Message[]>(initialPrompt ? [{ id: 'init', role: 'user', content: initialPrompt }] : [])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [abortController, setAbortController] = useState<AbortController | null>(null)
  const streamRef = useRef<HTMLDivElement | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  // Auto-scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isStreaming])

  const startStreaming = async (prompt: string) => {
    if (!prompt.trim() || isStreaming) return
    const ac = new AbortController()
    setAbortController(ac)
    setIsStreaming(true)

    const userMsg: Message = { id: Date.now() + '-u', role: 'user', content: prompt }
    const assistantId = Date.now() + '-a'
    setMessages(prev => [...prev, userMsg, { id: assistantId, role: 'assistant', content: '', pending: true }])

    const appendToken = (token: string) => {
      setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: m.content + token } : m))
    }
    const finish = () => {
      setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, pending: false } : m))
      setIsStreaming(false)
      setAbortController(null)
    }

    try {
      await onSend(prompt, appendToken, finish, ac.signal)
    } catch (e) {
      console.error('Streaming error', e)
      finish()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const toSend = input
    setInput('')
    startStreaming(toSend)
  }

  const abort = () => {
    abortController?.abort()
    setIsStreaming(false)
    setAbortController(null)
    setMessages(prev => prev.map(m => m.pending ? { ...m, pending: false, content: m.content + '\n\n[Generation aborted]' } : m))
  }

  return (
    <Card className={`flex flex-col h-full ${className}`}>      
      <div ref={streamRef} className="flex-1 overflow-y-auto space-y-4 p-4 scrollbar-thin">
        <AnimatePresence initial={false}>
          {messages.map(m => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`rounded-xl px-4 py-3 text-sm leading-relaxed shadow-sm border ${m.role === 'user' ? 'bg-[color:var(--color-brand)]/10 border-[color:var(--color-brand)]/30 self-end ml-auto' : 'bg-muted/40 border-muted/30'}`}
            >
              <div className="mb-1 font-medium text-xs uppercase tracking-wide opacity-70">{m.role === 'user' ? 'You' : 'Valnix AI'}</div>
              <div className="whitespace-pre-wrap">
                {m.content || (m.pending ? <span className="opacity-50">Thinking...</span> : null)}
                {m.pending && (
                  <span className="inline-flex ml-2">
                    <Loader2 className="w-3 h-3 animate-spin" />
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {!messages.length && (
          <div className="text-center text-sm text-muted-foreground py-10">
            <Sparkles className="w-5 h-5 mx-auto mb-2" />
            Start a conversation to generate tailored insights.
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t p-3 space-y-3">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="resize-none"
          disabled={isStreaming}
        />
        <div className="flex items-center gap-2 justify-between">
          <div className="text-xs text-muted-foreground">
            {isStreaming ? 'Streaming response...' : generating ? 'Preparing...' : 'Press Enter to send'}
          </div>
          <div className="flex gap-2">
            {isStreaming && (
              <Button type="button" variant="destructive" size="sm" onClick={abort}>
                <StopCircle className="w-4 h-4 mr-1" /> Stop
              </Button>
            )}
            <Button disabled={isStreaming || !input.trim()} size="sm" type="submit">
              <Send className="w-4 h-4 mr-1" /> Send
            </Button>
          </div>
        </div>
      </form>
    </Card>
  )
}
