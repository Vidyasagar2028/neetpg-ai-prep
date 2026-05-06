export type Subject =
  | 'Anatomy'
  | 'Physiology'
  | 'Biochemistry'
  | 'Pathology'
  | 'Pharmacology'
  | 'Microbiology'
  | 'Forensic Medicine'
  | 'PSM'
  | 'ENT'
  | 'Ophthalmology'
  | 'Medicine'
  | 'Surgery'
  | 'Pediatrics'
  | 'OBGYN'
  | 'Orthopedics'
  | 'Dermatology'
  | 'Psychiatry'
  | 'Radiology'
  | 'Anesthesia';

export interface MCQ {
  id: string;
  signature: string;
  subject: Subject;
  topic: string;
  style: 'conceptual' | 'clinical' | 'pyq' | 'integrated';
  stem: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  wrongOptionRationales: string[];
  examPearl: string;
}

export interface SessionStats {
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface TopicPerformance {
  attempts: number;
  correct: number;
}

export interface PersonalizationState {
  seenSignatures: string[];
  weakTopics: string[];
  strongTopics: string[];
  bookmarkedSignatures: string[];
  wrongSignatures: string[];
}
