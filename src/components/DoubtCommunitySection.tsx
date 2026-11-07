import React, { useState, useEffect } from 'react';
import { Bot, CheckCircle, ChevronDown, ChevronUp, GraduationCap, Loader2, MessageSquare, Plus, Send, Sparkles, ThumbsUp, User } from 'lucide-react';
import { DoubtComment, DoubtReply, StudentProfile } from '../types/quantum';
import { loadDoubts, saveDoubts } from '../lib/doubtsData';
import { generateAiTeacherExplanation } from '../lib/aiDoubtExplainer';

interface DoubtCommunitySectionProps {
  profile: StudentProfile;
}

export const DoubtCommunitySection: React.FC<DoubtCommunitySectionProps> = ({ profile }) => {
  const [doubts, setDoubts] = useState<DoubtComment[]>(loadDoubts);
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<number>(0);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({ doubt_1: true, doubt_2: true });
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [isGeneratingAi, setIsGeneratingAi] = useState<Record<string, boolean>>({});

  // New Question Form state
  const [showAskForm, setShowAskForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newText, setNewText] = useState<string>('');
  const [newLevelId, setNewLevelId] = useState<number>(1);
  const [newTag, setNewTag] = useState<string>('');

  useEffect(() => {
    saveDoubts(doubts);
  }, [doubts]);

  const handleUpvoteDoubt = (doubtId: string) => {
    setDoubts((prev) =>
      prev.map((d) => (d.id === doubtId ? { ...d, upvotes: d.upvotes + 1 } : d))
    );
  };

  const handleUpvoteReply = (doubtId: string, replyId: string) => {
    setDoubts((prev) =>
      prev.map((d) => {
        if (d.id !== doubtId) return d;
        return {
          ...d,
          replies: d.replies.map((r) =>
            r.id === replyId ? { ...r, upvotes: r.upvotes + 1 } : r
          ),
        };
      })
    );
  };

  const handleAddReply = (doubtId: string) => {
    const text = replyTexts[doubtId]?.trim();
    if (!text) return;

    const newReply: DoubtReply = {
      id: 'rep_' + Date.now(),
      authorName: profile.nickname || 'Class 10 Student',
      authorRole: 'student',
      text,
      timestamp: Date.now(),
      upvotes: 0,
    };

    setDoubts((prev) =>
      prev.map((d) => (d.id === doubtId ? { ...d, replies: [...d.replies, newReply] } : d))
    );

    setReplyTexts((prev) => ({ ...prev, [doubtId]: '' }));
    setExpandedReplies((prev) => ({ ...prev, [doubtId]: true }));
  };

  const handleTriggerAiTeacherExplanation = (doubt: DoubtComment) => {
    setIsGeneratingAi((prev) => ({ ...prev, [doubt.id]: true }));
    setExpandedReplies((prev) => ({ ...prev, [doubt.id]: true }));

    setTimeout(() => {
      const exp = generateAiTeacherExplanation(doubt.title, doubt.text, doubt.levelId, profile.nickname || 'Student');
      const formattedText = `${exp.directAnswer}\n\n💡 Class 10 Analogy: ${exp.everydayAnalogy}\n\n🔬 Lab Experiment: ${exp.labExperimentStep}\n\n⚠️ ${exp.examAlert}`;

      const aiReply: DoubtReply = {
        id: 'rep_ai_' + Date.now(),
        authorName: `AI Teacher Explainer (on behalf of ${exp.teacherName})`,
        authorRole: 'ai_explainer',
        text: formattedText,
        timestamp: Date.now(),
        upvotes: 1,
      };

      setDoubts((prev) =>
        prev.map((d) => (d.id === doubt.id ? { ...d, isTeacherAnswered: true, replies: [...d.replies, aiReply] } : d))
      );
      setIsGeneratingAi((prev) => ({ ...prev, [doubt.id]: false }));
    }, 700);
  };

  const handleCreateDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newText.trim()) return;

    const exp = generateAiTeacherExplanation(newTitle, newText, newLevelId, profile.nickname || 'Student');
    const formattedText = `${exp.directAnswer}\n\n💡 Class 10 Analogy: ${exp.everydayAnalogy}\n\n🔬 Try This in the Lab: ${exp.labExperimentStep}\n\n⚠️ Board Exam Alert: ${exp.examAlert}`;

    const newDoubt: DoubtComment = {
      id: 'doubt_' + Date.now(),
      levelId: newLevelId,
      levelTitle: `Level ${newLevelId}`,
      studentName: profile.nickname || 'Class 10 Student',
      studentClass: profile.schoolClass || 'Class 10',
      title: newTitle.trim(),
      text: newText.trim(),
      tags: newTag.trim() ? [newTag.trim(), `Level ${newLevelId}`] : [`Level ${newLevelId}`],
      upvotes: 1,
      timestamp: Date.now(),
      isTeacherAnswered: true,
      replies: [
        {
          id: 'rep_ai_' + Date.now(),
          authorName: `AI Teacher Explainer (on behalf of ${exp.teacherName})`,
          authorRole: 'ai_explainer',
          text: formattedText,
          timestamp: Date.now(),
          upvotes: 1,
        },
      ],
    };

    setDoubts([newDoubt, ...doubts]);
    setExpandedReplies((prev) => ({ ...prev, [newDoubt.id]: true }));
    setNewTitle('');
    setNewText('');
    setNewTag('');
    setShowAskForm(false);
  };

  const filteredDoubts = doubts.filter(
    (d) => selectedLevelFilter === 0 || d.levelId === selectedLevelFilter
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 mb-1">
            <span>Collaborative Student Discussion</span>
            <span aria-hidden="true">·</span>
            <span>Indian Physics Faculty Guidance (Mrs. Sunita Rao & Mr. Rajesh Nair)</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Quantum Doubt & Discussion Forum
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Have a question on wave interference, Pauli phase flips, or measurement collapse? Ask your classmates, or click <strong className="text-amber-800 font-semibold">"Ask AI Teacher"</strong> for an instant pedagogical breakdown with Class 10 everyday analogies and lab steps.
          </p>
        </div>

        <button
          onClick={() => setShowAskForm(!showAskForm)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-700 hover:bg-sky-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer shrink-0 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>{showAskForm ? 'Close Question Form' : 'Ask a New Doubt'}</span>
        </button>
      </div>

      {/* Ask Doubt Form */}
      {showAskForm && (
        <form
          onSubmit={handleCreateDoubt}
          className="bg-white border-2 border-sky-300 rounded-xl p-6 shadow-md space-y-4 animate-fadeIn"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-700" />
            <span>Post a Doubt to the School Community</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Question Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Why does Pauli-Z have no effect on state |0⟩?"
                className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Course Level
              </label>
              <select
                value={newLevelId}
                onChange={(e) => setNewLevelId(Number(e.target.value))}
                className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500 cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Level {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Detailed Question / What confused you?
            </label>
            <textarea
              required
              rows={3}
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Explain what experiment you ran, what you expected to see, and what happened instead..."
              className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-500">
              Posting as: <strong className="text-slate-800">{profile.nickname || 'Class 10 Student'}</strong> ({profile.schoolClass})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAskForm(false)}
                className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-sky-700 hover:bg-sky-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Submit Doubt
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-[#F5EFE6] border border-[#E8DFC9] rounded-xl overflow-x-auto">
        <button
          onClick={() => setSelectedLevelFilter(0)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            selectedLevelFilter === 0 ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Topics ({doubts.length})
        </button>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((lvl) => {
          const count = doubts.filter((d) => d.levelId === lvl).length;
          return (
            <button
              key={lvl}
              onClick={() => setSelectedLevelFilter(lvl)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                selectedLevelFilter === lvl ? 'bg-white text-sky-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Level {lvl} {count > 0 && `(${count})`}
            </button>
          );
        })}
      </div>

      {/* Doubts List */}
      <div className="space-y-4">
        {filteredDoubts.length === 0 ? (
          <div className="bg-white border border-[#E8DEC8] rounded-xl p-8 text-center text-slate-500 text-xs">
            No doubts found for Level {selectedLevelFilter}. Be the first student to ask a question!
          </div>
        ) : (
          filteredDoubts.map((doubt) => {
            const isRepliesOpen = expandedReplies[doubt.id] ?? true;

            return (
              <div
                key={doubt.id}
                className="bg-white border border-[#E8DEC8] rounded-xl p-5 shadow-sm space-y-4"
              >
                {/* Doubt Card Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-800">{doubt.studentName}</span>
                      <span className="text-slate-400">·</span>
                      <span>{doubt.studentClass}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-sky-700 font-mono font-bold">Level {doubt.levelId}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {doubt.title}
                    </h3>
                  </div>

                  {/* Upvote button */}
                  <button
                    onClick={() => handleUpvoteDoubt(doubt.id)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAF6F0] hover:bg-sky-50 border border-[#E8DFC9] hover:border-sky-300 rounded-lg text-xs font-semibold text-slate-700 hover:text-sky-800 transition-colors cursor-pointer shrink-0"
                    title="Helpful question"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">{doubt.upvotes}</span>
                  </button>
                </div>

                {/* Question body */}
                <p className="text-xs text-slate-700 leading-relaxed bg-[#FAF8F5] p-3 rounded-lg border border-[#E8DFC9]">
                  {doubt.text}
                </p>

                {/* Tags and reply toggle bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#F0E8DC]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {doubt.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="bg-[#F0F6FC] text-sky-800 border border-[#D7E8F7] px-2 py-0.5 rounded text-[10px] font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                    {doubt.isTeacherAnswered && (
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Teacher Guided</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* One-Click AI Teacher Explanation Trigger */}
                    <button
                      onClick={() => handleTriggerAiTeacherExplanation(doubt)}
                      disabled={isGeneratingAi[doubt.id]}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                      title="Generate instant pedagogical breakdown by AI Teacher"
                    >
                      {isGeneratingAi[doubt.id] ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin text-amber-700" />
                          <span>Consulting AI Teacher...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 text-amber-600 fill-amber-500" />
                          <span>Ask AI Teacher</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() =>
                        setExpandedReplies((prev) => ({ ...prev, [doubt.id]: !isRepliesOpen }))
                      }
                      className="flex items-center gap-1 text-slate-600 hover:text-sky-800 font-semibold cursor-pointer px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{doubt.replies.length} {doubt.replies.length === 1 ? 'Answer' : 'Answers'}</span>
                      {isRepliesOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Replies Thread */}
                {isRepliesOpen && (
                  <div className="pt-3 border-t border-[#F0E8DC] space-y-3">
                    {doubt.replies.map((reply) => {
                      const isTeacher = reply.authorRole === 'teacher';
                      const isAI = reply.authorRole === 'ai_explainer';

                      let badgeStyle = 'bg-slate-100 text-slate-700';
                      let roleLabel = 'Student Answer';
                      let boxStyle = 'bg-[#FAF8F5] border-slate-200';

                      if (isTeacher) {
                        badgeStyle = 'bg-emerald-100 text-emerald-800 font-bold';
                        roleLabel = 'Faculty Verified';
                        boxStyle = 'bg-emerald-50/50 border-emerald-200';
                      } else if (isAI) {
                        badgeStyle = 'bg-sky-100 text-sky-800 font-bold';
                        roleLabel = 'AI Concept Note';
                        boxStyle = 'bg-sky-50/50 border-sky-200';
                      }

                      return (
                        <div
                          key={reply.id}
                          className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${boxStyle}`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {isAI ? (
                                <Bot className="w-3.5 h-3.5 text-sky-700" />
                              ) : (
                                <User className="w-3.5 h-3.5 text-slate-700" />
                              )}
                              <span className="font-bold text-slate-900">{reply.authorName}</span>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded ${badgeStyle}`}>
                                {roleLabel}
                              </span>
                            </div>

                            <button
                              onClick={() => handleUpvoteReply(doubt.id, reply.id)}
                              className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              <ThumbsUp className="w-3 h-3" />
                              <span className="font-mono">{reply.upvotes}</span>
                            </button>
                          </div>

                          <p className="text-slate-800 leading-relaxed pl-5">
                            {reply.text}
                          </p>
                        </div>
                      );
                    })}

                    {/* Quick reply input */}
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="text"
                        value={replyTexts[doubt.id] || ''}
                        onChange={(e) =>
                          setReplyTexts((prev) => ({ ...prev, [doubt.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddReply(doubt.id);
                        }}
                        placeholder="Write a helpful answer or observation..."
                        className="flex-1 bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                      <button
                        onClick={() => handleAddReply(doubt.id)}
                        className="px-3.5 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Send className="w-3 h-3" />
                        <span>Reply</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
