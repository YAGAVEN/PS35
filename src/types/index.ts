export interface Draft {
  id: string;
  title: string;
  description: string;
  uploadedAt: string;
  status: 'active' | 'closed' | 'draft';
  chapters: Chapter[];
}

export interface Chapter {
  id: string;
  title: string;
  order: number;
  sections: Section[];
}

export interface Section {
  id: string;
  title: string;
  content: string;
  order: number;
  chapterId: string;
}

export interface Comment {
  id: string;
  draftId: string;
  chapterId: string;
  sectionId: string;
  userChoice: 'agreement' | 'removal' | 'modification';
  reasoning: string;
  attachment?: FileMetadata;
  submittedAt: string;
  userInfo: {
    name: string;
    email: string;
    organization?: string;
  };
  analysis?: CommentAnalysis;
}

export interface FileMetadata {
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

export interface CommentAnalysis {
  sentiment: 'positive' | 'neutral' | 'negative';
  confidence: number;
  aspectClassification: string[];
  evidenceStrength: number;
  keyPoints: string[];
}

export interface SectionAnalytics {
  sectionId: string;
  totalComments: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  userChoiceBreakdown: {
    agreement: number;
    removal: number;
    modification: number;
  };
  impactScore: number;
  recommendation: 'ignore' | 'modify' | 'remove';
  averageEvidenceStrength: number;
  controversyLevel: 'low' | 'medium' | 'high';
}

export interface DashboardData {
  draft: Draft;
  comments: Comment[];
  sectionAnalytics: SectionAnalytics[];
  overallStats: {
    totalComments: number;
    avgSentiment: number;
    highImpactSections: number;
    evidenceSubmissions: number;
  };
}