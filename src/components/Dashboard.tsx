import React, { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, Users, FileText, Filter } from 'lucide-react';
import { DashboardData, SectionAnalytics } from '../types';
import { SentimentChart } from './SentimentChart';
import { ImpactHeatmap } from './ImpactHeatmap';
import { RecommendationList } from './RecommendationList';

interface DashboardProps {
  data: DashboardData;
}

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [sortBy, setSortBy] = useState<'impact' | 'comments' | 'controversy'>('impact');

  const filteredSections = useMemo(() => {
    let sections = data.sectionAnalytics;
    
    if (selectedChapter !== 'all') {
      const chapterSectionIds = data.draft.chapters
        .find(ch => ch.id === selectedChapter)?.sections
        .map(s => s.id) || [];
      sections = sections.filter(s => chapterSectionIds.includes(s.sectionId));
    }

    return sections.sort((a, b) => {
      switch (sortBy) {
        case 'impact':
          return b.impactScore - a.impactScore;
        case 'comments':
          return b.totalComments - a.totalComments;
        case 'controversy':
          const controversyOrder = { high: 3, medium: 2, low: 1 };
          return controversyOrder[b.controversyLevel] - controversyOrder[a.controversyLevel];
        default:
          return 0;
      }
    });
  }, [data, selectedChapter, sortBy]);

  const getStatCardColor = (value: number, type: 'sentiment' | 'impact' | 'evidence') => {
    if (type === 'sentiment') {
      if (value >= 0.7) return 'bg-green-500';
      if (value >= 0.4) return 'bg-yellow-500';
      return 'bg-red-500';
    }
    if (type === 'impact') {
      if (value >= 70) return 'bg-red-500';
      if (value >= 40) return 'bg-yellow-500';
      return 'bg-green-500';
    }
    if (type === 'evidence') {
      if (value >= 0.7) return 'bg-green-500';
      if (value >= 0.4) return 'bg-yellow-500';
      return 'bg-gray-500';
    }
    return 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analysis Dashboard</h1>
        <h2 className="text-xl text-gray-700 mb-4">{data.draft.title}</h2>
        <p className="text-gray-600">{data.draft.description}</p>
      </div>

      {/* Overall Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Comments</p>
              <p className="text-2xl font-bold text-gray-900">{data.overallStats.totalComments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <TrendingUp className={`w-8 h-8 mr-3 text-white`} />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Avg Sentiment</p>
              <div className="flex items-center space-x-2">
                <p className="text-2xl font-bold text-gray-900">
                  {(data.overallStats.avgSentiment * 100).toFixed(0)}%
                </p>
                <div className={`w-3 h-3 rounded-full ${getStatCardColor(data.overallStats.avgSentiment, 'sentiment')}`}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <AlertTriangle className="w-8 h-8 text-amber-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">High Impact Sections</p>
              <p className="text-2xl font-bold text-gray-900">{data.overallStats.highImpactSections}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <FileText className="w-8 h-8 text-green-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Evidence Submissions</p>
              <p className="text-2xl font-bold text-gray-900">{data.overallStats.evidenceSubmissions}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-700">Filters:</span>
          </div>
          
          <select
            value={selectedChapter}
            onChange={(e) => setSelectedChapter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Chapters</option>
            {data.draft.chapters.map(chapter => (
              <option key={chapter.id} value={chapter.id}>
                Chapter {chapter.order}: {chapter.title}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="impact">Sort by Impact Score</option>
            <option value="comments">Sort by Comment Count</option>
            <option value="controversy">Sort by Controversy Level</option>
          </select>
        </div>
      </div>

      {/* Charts and Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SentimentChart data={data} selectedChapter={selectedChapter} />
        <ImpactHeatmap data={data} />
      </div>

      {/* Recommendations */}
      <RecommendationList sections={filteredSections} draft={data.draft} />

      {/* Detailed Section Analysis */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Section Analysis</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredSections.map(section => {
            const sectionData = data.draft.chapters
              .flatMap(ch => ch.sections)
              .find(s => s.id === section.sectionId);
            const chapterData = data.draft.chapters
              .find(ch => ch.sections.some(s => s.id === section.sectionId));

            return (
              <div key={section.sectionId} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900">
                      {chapterData?.title} - {sectionData?.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {section.totalComments} comments • Impact Score: {section.impactScore}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      section.recommendation === 'remove' ? 'bg-red-100 text-red-800' :
                      section.recommendation === 'modify' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {section.recommendation.charAt(0).toUpperCase() + section.recommendation.slice(1)}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      section.controversyLevel === 'high' ? 'bg-red-100 text-red-800' :
                      section.controversyLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {section.controversyLevel.charAt(0).toUpperCase() + section.controversyLevel.slice(1)} Controversy
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h5 className="font-medium text-gray-900 mb-2">Sentiment Breakdown</h5>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-green-600">Positive</span>
                        <span className="text-sm font-medium">{section.sentimentBreakdown.positive}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Neutral</span>
                        <span className="text-sm font-medium">{section.sentimentBreakdown.neutral}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-red-600">Negative</span>
                        <span className="text-sm font-medium">{section.sentimentBreakdown.negative}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h5 className="font-medium text-gray-900 mb-2">Position Breakdown</h5>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-green-600">Agreement</span>
                        <span className="text-sm font-medium">{section.userChoiceBreakdown.agreement}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-yellow-600">Modification</span>
                        <span className="text-sm font-medium">{section.userChoiceBreakdown.modification}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-red-600">Removal</span>
                        <span className="text-sm font-medium">{section.userChoiceBreakdown.removal}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h5 className="font-medium text-gray-900 mb-2">Evidence Metrics</h5>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Avg Evidence Strength</span>
                        <span className="text-sm font-medium">{section.averageEvidenceStrength}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">With Attachments</span>
                        <span className="text-sm font-medium">
                          {data.comments.filter(c => c.sectionId === section.sectionId && c.attachment).length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};