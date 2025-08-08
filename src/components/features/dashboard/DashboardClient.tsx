import { useEffect, useState } from 'react';
import { useAI } from '@/hooks/useAI';
import type { AIResponse } from '@/services/ai/types';

export function DashboardClient() {
  const { generateFromTemplate, loading, error } = useAI();
  const [insights, setInsights] = useState<AIResponse | null>(null);

  useEffect(() => {
    const loadInsights = async () => {
      const response = await generateFromTemplate('business-analysis', {
        business: 'Valnix AI SaaS',
        industry: 'Technology',
        targetMarket: 'Business Founders'
      });
      
      if (response) {
        setInsights(response);
      }
    };

    loadInsights();
  }, [generateFromTemplate]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-6">
        Welcome to your Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Stats Card */}
        <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-white mb-2">
            AI Credits Used
          </h3>
          <p className="text-3xl font-bold text-brand-500">250</p>
        </div>

        {/* Active Projects Card */}
        <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-white mb-2">
            Active Projects
          </h3>
          <p className="text-3xl font-bold text-brand-500">3</p>
        </div>

        {/* Recent Activity Card */}
        <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-white mb-2">
            Recent Activity
          </h3>
          <ul className="space-y-2 text-gray-300">
            <li>Created new business plan</li>
            <li>Updated market analysis</li>
            <li>Generated pitch deck</li>
          </ul>
        </div>
      </div>

      {/* AI Insights Section */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-white mb-4">
          AI Business Insights
        </h2>
        
        {loading && (
          <div className="text-gray-400">Loading insights...</div>
        )}

        {error && (
          <div className="text-red-500">
            Failed to load insights: {error.message}
          </div>
        )}

        {insights && (
          <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
            <pre className="whitespace-pre-wrap text-gray-300">
              {insights.content}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
