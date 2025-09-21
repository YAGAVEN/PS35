import React, { useMemo } from 'react';
import { DashboardData } from '../types';

interface SentimentChartProps {
  data: DashboardData;
  selectedChapter: string;
}

export const SentimentChart: React.FC<SentimentChartProps> = ({ data, selectedChapter }) => {
  const chartData = useMemo(() => {
    let analytics = data.sectionAnalytics;
    
    if (selectedChapter !== 'all') {
      const chapterSectionIds = data.draft.chapters
        .find(ch => ch.id === selectedChapter)?.sections
        .map(s => s.id) || [];
      analytics = analytics.filter(a => chapterSectionIds.includes(a.sectionId));
    }

    const totalComments = analytics.reduce((sum, a) => sum + a.totalComments, 0);
    const totalPositive = analytics.reduce((sum, a) => sum + a.sentimentBreakdown.positive, 0);
    const totalNeutral = analytics.reduce((sum, a) => sum + a.sentimentBreakdown.neutral, 0);
    const totalNegative = analytics.reduce((sum, a) => sum + a.sentimentBreakdown.negative, 0);

    return {
      positive: totalComments > 0 ? (totalPositive / totalComments) * 100 : 0,
      neutral: totalComments > 0 ? (totalNeutral / totalComments) * 100 : 0,
      negative: totalComments > 0 ? (totalNegative / totalComments) * 100 : 0,
      totalComments
    };
  }, [data, selectedChapter]);

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Sentiment Analysis</h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-green-700">Positive</span>
          <span className="text-sm text-gray-600">{chartData.positive.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-green-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${chartData.positive}%` }}
          ></div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Neutral</span>
          <span className="text-sm text-gray-600">{chartData.neutral.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gray-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${chartData.neutral}%` }}
          ></div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-red-700">Negative</span>
          <span className="text-sm text-gray-600">{chartData.negative.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-red-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${chartData.negative}%` }}
          ></div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-center">
          <p className="text-sm text-gray-600">Total Comments Analyzed</p>
          <p className="text-2xl font-bold text-gray-900">{chartData.totalComments}</p>
        </div>
      </div>
    </div>
  );
};