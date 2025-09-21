import React from 'react';
import { DashboardData } from '../types';

interface ImpactHeatmapProps {
  data: DashboardData;
}

export const ImpactHeatmap: React.FC<ImpactHeatmapProps> = ({ data }) => {
  const getHeatmapColor = (impactScore: number) => {
    if (impactScore >= 80) return 'bg-red-600';
    if (impactScore >= 60) return 'bg-red-400';
    if (impactScore >= 40) return 'bg-yellow-400';
    if (impactScore >= 20) return 'bg-green-400';
    return 'bg-green-200';
  };

  const getHeatmapIntensity = (impactScore: number) => {
    return Math.min(1, impactScore / 100);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Impact Heatmap</h3>
      
      <div className="space-y-4">
        {data.draft.chapters.map(chapter => (
          <div key={chapter.id} className="border border-gray-200 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">
              Chapter {chapter.order}: {chapter.title}
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {chapter.sections.map(section => {
                const analytics = data.sectionAnalytics.find(a => a.sectionId === section.id);
                const impactScore = analytics?.impactScore || 0;
                
                return (
                  <div
                    key={section.id}
                    className={`relative p-3 rounded-lg border transition-all duration-200 hover:shadow-md ${getHeatmapColor(impactScore)}`}
                    style={{ 
                      opacity: 0.3 + (getHeatmapIntensity(impactScore) * 0.7)
                    }}
                  >
                    <div className="text-white">
                      <p className="font-medium text-sm">{section.title}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs">
                          {analytics?.totalComments || 0} comments
                        </span>
                        <span className="text-xs font-bold">
                          Score: {impactScore}
                        </span>
                      </div>
                    </div>
                    
                    {analytics?.recommendation && analytics.recommendation !== 'ignore' && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2 border-current"></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Legend</h4>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-600 rounded"></div>
            <span>High Impact (80-100)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-400 rounded"></div>
            <span>Medium-High (60-79)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-400 rounded"></div>
            <span>Medium (40-59)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-400 rounded"></div>
            <span>Low-Medium (20-39)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-200 rounded"></div>
            <span>Low Impact (0-19)</span>
          </div>
        </div>
      </div>
    </div>
  );
};