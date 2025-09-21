import React from 'react';
import { AlertTriangle, Edit3, Trash2, CheckCircle } from 'lucide-react';
import { SectionAnalytics, Draft } from '../types';

interface RecommendationListProps {
  sections: SectionAnalytics[];
  draft: Draft;
}

export const RecommendationList: React.FC<RecommendationListProps> = ({ sections, draft }) => {
  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'remove':
        return <Trash2 className="w-5 h-5 text-red-600" />;
      case 'modify':
        return <Edit3 className="w-5 h-5 text-yellow-600" />;
      default:
        return <CheckCircle className="w-5 h-5 text-green-600" />;
    }
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'remove':
        return 'bg-red-50 border-red-200';
      case 'modify':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-green-50 border-green-200';
    }
  };

  const getRecommendationText = (section: SectionAnalytics) => {
    const sectionData = draft.chapters
      .flatMap(ch => ch.sections)
      .find(s => s.id === section.sectionId);

    switch (section.recommendation) {
      case 'remove':
        return `Strong negative sentiment (${section.sentimentBreakdown.negative} comments) and ${section.userChoiceBreakdown.removal} removal requests suggest this section should be reconsidered.`;
      case 'modify':
        return `Mixed sentiment with ${section.userChoiceBreakdown.modification} modification requests indicate this section needs revision.`;
      default:
        return `Positive response with ${section.sentimentBreakdown.positive} positive comments. No significant changes needed.`;
    }
  };

  const highPriorityRecommendations = sections.filter(s => s.recommendation !== 'ignore');

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h3 className="text-lg font-medium text-gray-900">AI Recommendations</h3>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          Automated analysis suggests the following actions based on public feedback
        </p>
      </div>

      <div className="p-6">
        {highPriorityRecommendations.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No High-Priority Actions Required</h4>
            <p className="text-gray-600">
              All sections have received generally positive feedback. Continue monitoring for new comments.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {highPriorityRecommendations.map(section => {
              const sectionData = draft.chapters
                .flatMap(ch => ch.sections)
                .find(s => s.id === section.sectionId);
              const chapterData = draft.chapters
                .find(ch => ch.sections.some(s => s.id === section.sectionId));

              return (
                <div
                  key={section.sectionId}
                  className={`border rounded-lg p-4 ${getRecommendationColor(section.recommendation)}`}
                >
                  <div className="flex items-start space-x-3">
                    {getRecommendationIcon(section.recommendation)}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">
                          {chapterData?.title} - {sectionData?.title}
                        </h4>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600">
                            Impact: {section.impactScore}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            section.recommendation === 'remove' ? 'bg-red-100 text-red-800' :
                            section.recommendation === 'modify' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {section.recommendation.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 mb-3">
                        {getRecommendationText(section)}
                      </p>
                      
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>
                          {section.totalComments} total comments • 
                          Evidence strength: {(section.averageEvidenceStrength * 100).toFixed(0)}%
                        </span>
                        <span className={`font-medium ${
                          section.controversyLevel === 'high' ? 'text-red-600' :
                          section.controversyLevel === 'medium' ? 'text-yellow-600' :
                          'text-gray-600'
                        }`}>
                          {section.controversyLevel.charAt(0).toUpperCase() + section.controversyLevel.slice(1)} Controversy
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};