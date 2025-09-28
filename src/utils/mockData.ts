import { Draft, Comment, CommentAnalysis, SectionAnalytics } from '../types';

export const mockDraft: Draft = {
  id: 'draft-001',
  title: 'Digital Privacy Protection Act 2025',
  description: 'Comprehensive legislation governing data privacy, digital rights, and corporate accountability in the digital age.',
  uploadedAt: '2025-01-10T09:00:00Z',
  status: 'active',
  chapters: [
    {
      id: 'ch-001',
      title: 'Definitions and Scope',
      order: 1,
      sections: [
        {
          id: 'sec-001',
          title: 'Personal Data Definition',
          content: 'Personal data means any information relating to an identified or identifiable natural person...',
          order: 1,
          chapterId: 'ch-001'
        },
        {
          id: 'sec-002',
          title: 'Territorial Scope',
          content: 'This Act applies to all organizations processing personal data within the jurisdiction...',
          order: 2,
          chapterId: 'ch-001'
        }
      ]
    },
    {
      id: 'ch-002',
      title: 'Individual Rights',
      order: 2,
      sections: [
        {
          id: 'sec-003',
          title: 'Right to Access',
          content: 'Individuals have the right to obtain confirmation whether personal data is being processed...',
          order: 1,
          chapterId: 'ch-002'
        },
        {
          id: 'sec-004',
          title: 'Right to Deletion',
          content: 'Individuals have the right to erasure of personal data under specific circumstances...',
          order: 2,
          chapterId: 'ch-002'
        }
      ]
    },
    {
      id: 'ch-003',
      title: 'Corporate Obligations',
      order: 3,
      sections: [
        {
          id: 'sec-005',
          title: 'Data Protection Officer',
          content: 'Organizations must designate a Data Protection Officer for oversight...',
          order: 1,
          chapterId: 'ch-003'
        },
        {
          id: 'sec-006',
          title: 'Breach Notification',
          content: 'Organizations must notify authorities within 72 hours of discovering a data breach...',
          order: 2,
          chapterId: 'ch-003'
        }
      ]
    }
  ]
};

export const generateMockComments = (count: number = 50): Comment[] => {
  const comments: Comment[] = [];
  const reasoningTemplates = {
    agreement: [
      "This section provides essential protections for citizens and should be maintained as written.",
      "The current language strikes the right balance between protection and practicality.",
      "This provision addresses a critical gap in current privacy law."
    ],
    removal: [
      "This section creates unnecessary regulatory burden without clear benefit.",
      "The requirements are overly broad and could stifle innovation.",
      "Implementation costs would be prohibitive for small businesses."
    ],
    modification: [
      "The timeframe should be extended from 72 hours to 7 days for practical implementation.",
      "Exception should be added for emergency situations.",
      "Language needs clarification to avoid ambiguous interpretation."
    ]
  };

  const organizations = [
    'Tech Industry Association',
    'Privacy Rights Coalition',
    'Small Business Federation',
    'Consumer Protection Alliance',
    'Digital Rights Foundation',
    'Healthcare Data Council'
  ];

  const names = [
    'Sarah Johnson', 'Michael Chen', 'Emily Rodriguez', 'David Kim',
    'Lisa Thompson', 'James Wilson', 'Maria Garcia', 'Robert Lee',
    'Jennifer Davis', 'Kevin Brown', 'Amanda Taylor', 'Christopher Martinez'
  ];

  for (let i = 0; i < count; i++) {
    const userChoice = ['agreement', 'removal', 'modification'][Math.floor(Math.random() * 3)] as 'agreement' | 'removal' | 'modification';
    const sectionIds = ['sec-001', 'sec-002', 'sec-003', 'sec-004', 'sec-005', 'sec-006'];
    const selectedSection = sectionIds[Math.floor(Math.random() * sectionIds.length)];
    
    // Map section to chapter
    let chapterId = 'ch-001';
    if (selectedSection === 'sec-003' || selectedSection === 'sec-004') chapterId = 'ch-002';
    if (selectedSection === 'sec-005' || selectedSection === 'sec-006') chapterId = 'ch-003';

    comments.push({
      id: `comment-${String(i + 1).padStart(3, '0')}`,
      draftId: 'draft-001',
      chapterId,
      sectionId: selectedSection,
      userChoice,
      reasoning: reasoningTemplates[userChoice][Math.floor(Math.random() * reasoningTemplates[userChoice].length)],
      attachment: Math.random() > 0.7 ? {
        name: `evidence-${i + 1}.pdf`,
        size: Math.floor(Math.random() * 20000000) + 1000000,
        type: 'application/pdf',
        uploadedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      } : undefined,
      submittedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      userInfo: {
        name: names[Math.floor(Math.random() * names.length)],
        email: `user${i + 1}@example.com`,
        organization: Math.random() > 0.4 ? organizations[Math.floor(Math.random() * organizations.length)] : undefined
      }
    });
  }

  return comments;
};
// ...existing code...
export type AiRecommendation = {
    id: string;
    text: string;
    suggestedChange: string;
    priority: 'Low' | 'Medium' | 'High';
    changeRequired: boolean;
};

export type RowItem = {
    id: string;
    name: string;
    status: string;
    aiRecommendation: AiRecommendation; // single recommendation, not array
    // other cols...
};


// Example AI recommendations mapped to sections
const sectionRecommendations: Record<string, AiRecommendation> = {
  'sec-001': {
    id: 'sec-001-rec',
    text: 'Clarify the scope of what qualifies as personal data.',
    suggestedChange: 'Add examples of identifiers such as IP addresses or device IDs.',
    priority: 'High',
    changeRequired: true
  },
  'sec-002': {
    id: 'sec-002-rec',
    text: 'Jurisdictional scope may create conflicts with international law.',
    suggestedChange: 'Explicitly state cross-border applicability exceptions.',
    priority: 'Medium',
    changeRequired: true
  },
  'sec-003': {
    id: 'sec-003-rec',
    text: 'Right to access may need clearer timelines for compliance.',
    suggestedChange: 'Define a 30-day maximum response window for requests.',
    priority: 'High',
    changeRequired: true
  },
  'sec-004': {
    id: 'sec-004-rec',
    text: 'Right to deletion may conflict with legal retention requirements.',
    suggestedChange: 'Add exceptions for healthcare and financial data retention.',
    priority: 'Medium',
    changeRequired: true
  },
  'sec-005': {
    id: 'sec-005-rec',
    text: 'Data Protection Officer requirement may burden small firms.',
    suggestedChange: 'Allow SMEs to outsource DPO role instead of hiring full-time.',
    priority: 'Low',
    changeRequired: false
  },
  'sec-006': {
    id: 'sec-006-rec',
    text: '72-hour breach reporting may be impractical in all cases.',
    suggestedChange: 'Extend deadline to 5 business days for non-critical incidents.',
    priority: 'High',
    changeRequired: true
  }
};

// Create mock rows — one per section
export const mockRows: RowItem[] = mockDraft.chapters.flatMap(ch =>
  ch.sections.map(sec => ({
    id: `${sec.id}-row`,
    name: sec.title,
    status: 'Open', // default status for demo
    aiRecommendation: sectionRecommendations[sec.id]
  }))
);
