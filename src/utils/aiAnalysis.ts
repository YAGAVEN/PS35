import { Comment, CommentAnalysis, SectionAnalytics } from '../types';

export const simulateCommentAnalysis = (comment: Comment): CommentAnalysis => {
  const { reasoning, userChoice } = comment;
  
  // Simulate sentiment analysis
  let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
  let confidence = 0.5;
  
  const negativeKeywords = ['burden', 'prohibitive', 'excessive', 'problematic', 'remove', 'eliminate'];
  const positiveKeywords = ['essential', 'important', 'beneficial', 'necessary', 'support', 'excellent'];
  
  const lowerReasoning = reasoning.toLowerCase();
  const negativeScore = negativeKeywords.filter(word => lowerReasoning.includes(word)).length;
  const positiveScore = positiveKeywords.filter(word => lowerReasoning.includes(word)).length;
  
  if (userChoice === 'removal') {
    sentiment = 'negative';
    confidence = 0.7 + (negativeScore * 0.1);
  } else if (userChoice === 'agreement') {
    sentiment = 'positive';
    confidence = 0.6 + (positiveScore * 0.1);
  } else {
    sentiment = negativeScore > positiveScore ? 'negative' : positiveScore > negativeScore ? 'positive' : 'neutral';
    confidence = 0.5 + (Math.abs(negativeScore - positiveScore) * 0.1);
  }
  
  confidence = Math.min(0.95, Math.max(0.3, confidence));
  
  // Simulate aspect classification
  const aspects = [];
  if (lowerReasoning.includes('time') || lowerReasoning.includes('hour') || lowerReasoning.includes('day')) {
    aspects.push('timing');
  }
  if (lowerReasoning.includes('cost') || lowerReasoning.includes('business') || lowerReasoning.includes('burden')) {
    aspects.push('economic_impact');
  }
  if (lowerReasoning.includes('privacy') || lowerReasoning.includes('protection') || lowerReasoning.includes('data')) {
    aspects.push('privacy_rights');
  }
  if (lowerReasoning.includes('implementation') || lowerReasoning.includes('practical')) {
    aspects.push('implementation');
  }
  if (aspects.length === 0) {
    aspects.push('general');
  }
  
  // Simulate evidence strength
  const evidenceStrength = comment.attachment ? 
    Math.random() * 0.4 + 0.6 : // Higher strength with attachment
    Math.random() * 0.5 + 0.2;   // Lower strength without
  
  // Extract key points
  const sentences = reasoning.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const keyPoints = sentences.slice(0, Math.min(3, sentences.length)).map(s => s.trim());
  
  return {
    sentiment,
    confidence,
    aspectClassification: aspects,
    evidenceStrength,
    keyPoints
  };
};

export const calculateSectionAnalytics = (comments: Comment[], sectionId: string): SectionAnalytics => {
  const sectionComments = comments.filter(c => c.sectionId === sectionId);
  const totalComments = sectionComments.length;
  
  if (totalComments === 0) {
    return {
      sectionId,
      totalComments: 0,
      sentimentBreakdown: { positive: 0, neutral: 0, negative: 0 },
      userChoiceBreakdown: { agreement: 0, removal: 0, modification: 0 },
      impactScore: 0,
      recommendation: 'ignore',
      averageEvidenceStrength: 0,
      controversyLevel: 'low'
    };
  }
  
  // Calculate breakdowns
  const sentimentBreakdown = { positive: 0, neutral: 0, negative: 0 };
  const userChoiceBreakdown = { agreement: 0, removal: 0, modification: 0 };
  let totalEvidenceStrength = 0;
  
  sectionComments.forEach(comment => {
    if (!comment.analysis) {
      comment.analysis = simulateCommentAnalysis(comment);
    }
    
    sentimentBreakdown[comment.analysis.sentiment]++;
    userChoiceBreakdown[comment.userChoice]++;
    totalEvidenceStrength += comment.analysis.evidenceStrength;
  });
  
  const averageEvidenceStrength = totalEvidenceStrength / totalComments;
  
  // Calculate impact score (0-100)
  const negativeWeight = sentimentBreakdown.negative * 2;
  const removalWeight = userChoiceBreakdown.removal * 3;
  const modificationWeight = userChoiceBreakdown.modification * 1.5;
  const evidenceWeight = averageEvidenceStrength * 20;
  
  const impactScore = Math.min(100, 
    (negativeWeight + removalWeight + modificationWeight + evidenceWeight) * 
    (Math.log(totalComments + 1) / Math.log(10))
  );
  
  // Determine recommendation
  let recommendation: 'ignore' | 'modify' | 'remove' = 'ignore';
  
  if (impactScore > 70 && userChoiceBreakdown.removal > totalComments * 0.4) {
    recommendation = 'remove';
  } else if (impactScore > 40 && (userChoiceBreakdown.modification > totalComments * 0.3 || 
    sentimentBreakdown.negative > totalComments * 0.4)) {
    recommendation = 'modify';
  }
  
  // Determine controversy level
  const diversityScore = Math.min(
    sentimentBreakdown.positive,
    sentimentBreakdown.neutral,
    sentimentBreakdown.negative
  ) / totalComments;
  
  let controversyLevel: 'low' | 'medium' | 'high' = 'low';
  if (diversityScore > 0.2 && impactScore > 30) controversyLevel = 'medium';
  if (diversityScore > 0.15 && impactScore > 60) controversyLevel = 'high';
  
  return {
    sectionId,
    totalComments,
    sentimentBreakdown,
    userChoiceBreakdown,
    impactScore: Math.round(impactScore),
    recommendation,
    averageEvidenceStrength: Math.round(averageEvidenceStrength * 100) / 100,
    controversyLevel
  };
};