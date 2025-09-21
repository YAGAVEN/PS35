import React, { useState, useEffect } from 'react';
import { BarChart3, MessageSquare, Upload, Settings } from 'lucide-react';
import { CommentForm } from './components/CommentForm';
import { Dashboard } from './components/Dashboard';
import { mockDraft, generateMockComments } from './utils/mockData';
import { simulateCommentAnalysis, calculateSectionAnalytics } from './utils/aiAnalysis';
import { Comment, DashboardData } from './types';

type AppMode = 'public' | 'admin';

function App() {
  const [mode, setMode] = useState<AppMode>('public');
  const [comments, setComments] = useState<Comment[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  useEffect(() => {
    // Initialize with mock data
    const mockComments = generateMockComments(50);
    
    // Add analysis to each comment
    const analyzedComments = mockComments.map(comment => ({
      ...comment,
      analysis: simulateCommentAnalysis(comment)
    }));

    setComments(analyzedComments);
    
    // Calculate dashboard data
    const sectionAnalytics = mockDraft.chapters
      .flatMap(ch => ch.sections)
      .map(section => calculateSectionAnalytics(analyzedComments, section.id));

    const overallStats = {
      totalComments: analyzedComments.length,
      avgSentiment: sectionAnalytics.reduce((sum, sa) => {
        const total = sa.sentimentBreakdown.positive + sa.sentimentBreakdown.neutral + sa.sentimentBreakdown.negative;
        return sum + (total > 0 ? sa.sentimentBreakdown.positive / total : 0);
      }, 0) / sectionAnalytics.length,
      highImpactSections: sectionAnalytics.filter(sa => sa.impactScore >= 70).length,
      evidenceSubmissions: analyzedComments.filter(c => c.attachment).length
    };

    setDashboardData({
      draft: mockDraft,
      comments: analyzedComments,
      sectionAnalytics,
      overallStats
    });
  }, []);

  const handleCommentSubmit = (newComment: Omit<Comment, 'id' | 'submittedAt' | 'analysis'>) => {
    const comment: Comment = {
      ...newComment,
      id: `comment-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      analysis: simulateCommentAnalysis(newComment as Comment)
    };

    const updatedComments = [...comments, comment];
    setComments(updatedComments);

    // Recalculate dashboard data
    const sectionAnalytics = mockDraft.chapters
      .flatMap(ch => ch.sections)
      .map(section => calculateSectionAnalytics(updatedComments, section.id));

    const overallStats = {
      totalComments: updatedComments.length,
      avgSentiment: sectionAnalytics.reduce((sum, sa) => {
        const total = sa.sentimentBreakdown.positive + sa.sentimentBreakdown.neutral + sa.sentimentBreakdown.negative;
        return sum + (total > 0 ? sa.sentimentBreakdown.positive / total : 0);
      }, 0) / sectionAnalytics.length,
      highImpactSections: sectionAnalytics.filter(sa => sa.impactScore >= 70).length,
      evidenceSubmissions: updatedComments.filter(c => c.attachment).length
    };

    setDashboardData({
      draft: mockDraft,
      comments: updatedComments,
      sectionAnalytics,
      overallStats
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">
                Draft Comment Analyzer
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setMode('public')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  mode === 'public' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Public Comments</span>
              </button>
              
              <button
                onClick={() => setMode('admin')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  mode === 'admin' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Admin Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {mode === 'public' ? (
          <CommentForm draft={mockDraft} onSubmit={handleCommentSubmit} />
        ) : (
          dashboardData && <Dashboard data={dashboardData} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-gray-600">
              © 2025 Draft Comment Analyzer. Powered by AI-driven sentiment analysis.
            </div>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900">Privacy Policy</a>
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900">Terms of Service</a>
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;