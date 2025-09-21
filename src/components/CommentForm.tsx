import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { Draft, Comment } from '../types';

interface CommentFormProps {
  draft: Draft;
  onSubmit: (comment: Omit<Comment, 'id' | 'submittedAt' | 'analysis'>) => void;
}

export const CommentForm: React.FC<CommentFormProps> = ({ draft, onSubmit }) => {
  const [selectedChapter, setSelectedChapter] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [userChoice, setUserChoice] = useState<'agreement' | 'removal' | 'modification'>('agreement');
  const [reasoning, setReasoning] = useState('');
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    organization: ''
  });
  const [attachment, setAttachment] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const selectedChapterData = draft.chapters.find(ch => ch.id === selectedChapter);
  const selectedSectionData = selectedChapterData?.sections.find(sec => sec.id === selectedSection);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.size <= 25 * 1024 * 1024) { // 25MB limit
      setAttachment(file);
    } else {
      alert('File size must be 25MB or less');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSection || !reasoning.trim() || !userInfo.name.trim() || !userInfo.email.trim()) {
      return;
    }

    const comment: Omit<Comment, 'id' | 'submittedAt' | 'analysis'> = {
      draftId: draft.id,
      chapterId: selectedChapter,
      sectionId: selectedSection,
      userChoice,
      reasoning: reasoning.trim(),
      userInfo: {
        name: userInfo.name.trim(),
        email: userInfo.email.trim(),
        organization: userInfo.organization.trim() || undefined
      },
      attachment: attachment ? {
        name: attachment.name,
        size: attachment.size,
        type: attachment.type,
        uploadedAt: new Date().toISOString()
      } : undefined
    };

    onSubmit(comment);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Comment Submitted Successfully</h2>
          <p className="text-gray-600 mb-6">
            Thank you for your feedback on "{draft.title}". Your comment will be analyzed and included in the impact assessment.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Submit Another Comment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Public Comment Submission</h1>
      <h2 className="text-xl text-gray-700 mb-6">{draft.title}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Chapter <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedChapter}
              onChange={(e) => {
                setSelectedChapter(e.target.value);
                setSelectedSection('');
              }}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Choose a chapter...</option>
              {draft.chapters.map(chapter => (
                <option key={chapter.id} value={chapter.id}>
                  Chapter {chapter.order}: {chapter.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Section <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
              disabled={!selectedChapter}
            >
              <option value="">Choose a section...</option>
              {selectedChapterData?.sections.map(section => (
                <option key={section.id} value={section.id}>
                  {section.order}. {section.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Section Content Display */}
        {selectedSectionData && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">{selectedSectionData.title}</h3>
            <p className="text-gray-700 text-sm">{selectedSectionData.content}</p>
          </div>
        )}

        {/* User Choice */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Your Position <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { value: 'agreement', label: 'In Agreement', color: 'green' },
              { value: 'modification', label: 'Suggest Modification', color: 'yellow' },
              { value: 'removal', label: 'Suggest Removal', color: 'red' }
            ].map(choice => (
              <label
                key={choice.value}
                className={`relative flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  userChoice === choice.value
                    ? `border-${choice.color}-500 bg-${choice.color}-50`
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  value={choice.value}
                  checked={userChoice === choice.value}
                  onChange={(e) => setUserChoice(e.target.value as any)}
                  className="sr-only"
                />
                <span className="text-center font-medium">{choice.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Reasoning */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {userChoice === 'agreement' ? 'Supporting Reasoning' : 'Reasoning for Change'} <span className="text-red-500">*</span>
          </label>
          <textarea
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            rows={6}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Please provide detailed reasoning for your position..."
            required
          />
          <div className="mt-2 text-sm text-gray-500">
            {reasoning.length}/1000 characters
          </div>
        </div>

        {/* User Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={userInfo.name}
              onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={userInfo.email}
              onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Organization (Optional)
          </label>
          <input
            type="text"
            value={userInfo.organization}
            onChange={(e) => setUserInfo({ ...userInfo, organization: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Your organization or company name"
          />
        </div>

        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Supporting Evidence (Optional)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            {attachment ? (
              <div className="flex items-center justify-center space-x-3">
                <FileText className="w-8 h-8 text-blue-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">{attachment.name}</p>
                  <p className="text-sm text-gray-500">
                    {(attachment.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ) : (
              <label className="cursor-pointer">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">Upload Supporting Document</p>
                <p className="text-sm text-gray-500 mb-4">
                  PDF, DOC, DOCX up to 25MB
                </p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <span className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Choose File
                </span>
              </label>
            )}
          </div>
        </div>

        {/* Requirements Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-amber-800">Submission Requirements</h3>
              <div className="mt-2 text-sm text-amber-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>All fields marked with * are required</li>
                  <li>Reasoning must be provided for modification or removal suggestions</li>
                  <li>Supporting documents must be 25MB or less</li>
                  <li>Comments will be publicly visible after analysis</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Submit Comment
          </button>
        </div>
      </form>
    </div>
  );
};