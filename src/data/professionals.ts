import type { Professional } from '../types';

// DEMONSTRATION DATA ONLY. These people do not exist.
export const DEMO_PROFESSIONALS: Professional[] = [
  {
    id: 'demo-1', name: 'Demo Counsellor A', title: 'Counselling psychologist (sample profile)',
    specialisations: ['Work stress', 'Burnout', 'Career transitions'], languages: ['English', 'Tamil'],
    about: 'A sample profile showing how a counsellor for working professionals could be presented.',
    slots: ['Mon 10:00', 'Wed 18:30', 'Fri 12:00']
  },
  {
    id: 'demo-2', name: 'Demo Therapist B', title: 'Clinical psychologist (sample profile)',
    specialisations: ['Anxiety', 'Exam pressure', 'Sleep'], languages: ['English', 'Hindi', 'Telugu'],
    about: 'A sample profile showing how a student-focused clinician could be presented.',
    slots: ['Tue 16:00', 'Thu 19:00', 'Sat 11:00']
  },
  {
    id: 'demo-3', name: 'Demo Counsellor C', title: 'Mental health counsellor (sample profile)',
    specialisations: ['Loneliness', 'Relocation', 'Family expectations'], languages: ['English', 'Kannada', 'Malayalam'],
    about: 'A sample profile showing support for people living away from home.',
    slots: ['Mon 20:00', 'Thu 09:30', 'Sun 17:00']
  }
];
