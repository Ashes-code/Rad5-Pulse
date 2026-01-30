
import React from 'react';
import { Session, SessionStatus } from './types';

export const SIGNAL_METADATA = {
  GOT_IT: { label: 'I get this', emoji: '✅', color: 'bg-green-100 text-green-700 border-green-200' },
  CONFUSED: { label: "I'm confused", emoji: '🤔', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  IMPORTANT: { label: 'This is important', emoji: '⭐', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  QUESTION: { label: 'I want to ask', emoji: '🙋‍♂️', color: 'bg-purple-100 text-purple-700 border-purple-200' },
};

// Fix: Explicitly type MOCK_SESSIONS to Session[] to ensure 'status' property matches SessionStatus enum
export const MOCK_SESSIONS: Session[] = [
  {
    id: 's1',
    title: 'Fullstack Development - React & Node Basics',
    tutorId: 't1',
    startTime: new Date(Date.now() + 1000 * 60 * 10).toISOString(),
    meetLink: 'https://meet.google.com/abc-defg-hij',
    status: SessionStatus.LIVE,
    cohort: 'Alpha 2024'
  },
  {
    id: 's2',
    title: 'UI/UX Design Systems',
    tutorId: 't1',
    startTime: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    meetLink: 'https://meet.google.com/xyz-pqrs-uvw',
    status: SessionStatus.COMPLETED,
    cohort: 'Alpha 2024'
  }
];

export const MOCK_USERS = {
  STUDENT: { id: 'u1', name: 'Alex Johnson', role: 'STUDENT', avatar: 'https://picsum.photos/seed/alex/100' },
  TUTOR: { id: 't1', name: 'Tutor Sarah', role: 'TUTOR', avatar: 'https://picsum.photos/seed/sarah/100' }
};
