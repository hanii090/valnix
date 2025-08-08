import { redirect } from 'next/navigation'

export default function ToolsIndexPage() {
  // Redirect to the primary tool for now
  redirect('/tools/competitor-analysis')
}
