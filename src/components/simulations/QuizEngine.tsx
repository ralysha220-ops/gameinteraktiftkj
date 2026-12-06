'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import type { PublicAssessmentQuestion } from '@/types';

interface QuizEngineProps {
  questions: PublicAssessmentQuestion[];
}

interface AnswerFeedback {
  isCorrect: boolean;
  correctOptionKey: string;
  explanation: string;
  xpAwarded: number;
}

export function QuizEngine({ questions }: QuizEngineProps) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, AnswerFeedback>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setStartTime(Date.now());
  }, [questions.length]);

  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
        Belum ada soal evaluasi untuk misi ini.
      </div>
    );
  }

  const handleSubmit = async (questionId: string) => {
    const optionId = selected[questionId];
    if (!optionId) return;

    setSubmittingId(questionId);
    setErrorMsg(null);
    const timeSpentSec = Math.max(2, Math.round((Date.now() - startTime) / 1000));

    try {
      const res = await fetch('/api/assessments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId,
          selectedOptionId: optionId,
          timeSpentSec,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal memeriksa jawaban (pastikan Anda sudah login).');
        return;
      }
      setFeedbacks((prev) => ({ ...prev, [questionId]: data }));
      setStartTime(Date.now());
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
        <HelpCircle className="h-4 w-4" /> Evaluasi Kompetensi (Validasi Server-Side)
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-2 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {questions.map((q, idx) => {
        const fb = feedbacks[q.id];
        return (
          <div key={q.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>
                Soal #{idx + 1} · Indikator {q.indicatorCode}
              </span>
              <span className="uppercase">{q.difficulty}</span>
            </div>

            <p className="text-sm font-semibold text-white">{q.questionText}</p>

            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((opt) => {
                const chosen = selected[q.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(fb?.isCorrect)}
                    onClick={() => setSelected((prev) => ({ ...prev, [q.id]: opt.id }))}
                    className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                      chosen
                        ? 'border-cyan-400 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <strong className="mr-1.5 text-cyan-300">{opt.optionKey}.</strong>
                    {opt.optionText}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={!selected[q.id] || submittingId === q.id}
                onClick={() => handleSubmit(q.id)}
                className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:opacity-40"
              >
                {submittingId === q.id ? 'Memvalidasi...' : 'Kirim Jawaban'}
              </button>
            </div>

            {fb && (
              <div
                className={`rounded-xl border p-3 text-xs ${
                  fb.isCorrect
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-100'
                    : 'border-rose-500/40 bg-rose-950/30 text-rose-100'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {fb.isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span>Jawaban Benar! {fb.xpAwarded > 0 ? `(+${fb.xpAwarded} XP)` : ''}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-400" />
                      <span>Belum Tepat (Kunci: {fb.correctOptionKey})</span>
                    </>
                  )}
                </div>
                <p className="mt-1 text-slate-200">{fb.explanation}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
