import type { MCQ, PersonalizationState, Subject } from './types';

const SUBJECTS: Subject[] = [
  'Anatomy','Physiology','Biochemistry','Pathology','Pharmacology','Microbiology','Forensic Medicine','PSM','ENT','Ophthalmology','Medicine','Surgery','Pediatrics','OBGYN','Orthopedics','Dermatology','Psychiatry','Radiology','Anesthesia',
];

const STYLES: MCQ['style'][] = ['conceptual', 'clinical', 'pyq', 'integrated'];

const TOPIC_BANK: Record<Subject, string[]> = {
  Anatomy: ['Brachial plexus', 'Cavernous sinus', 'Femoral triangle'],
  Physiology: ['Renal clearance', 'Lung compliance', 'Cardiac cycle'],
  Biochemistry: ['Urea cycle defects', 'Enzyme inhibition', 'Lipoproteins'],
  Pathology: ['Cell injury', 'Inflammation mediators', 'Neoplasia markers'],
  Pharmacology: ['Autonomic drugs', 'Antimicrobials', 'Adverse effects'],
  Microbiology: ['Gram positive cocci', 'Virology', 'Sterilization'],
  'Forensic Medicine': ['IPC sections', 'Poisoning', 'Postmortem changes'],
  PSM: ['Epidemiology metrics', 'Vaccination', 'Biostatistics'],
  ENT: ['Otitis media', 'Epistaxis', 'Laryngeal lesions'],
  Ophthalmology: ['Glaucoma', 'Uveitis', 'Retinal detachment'],
  Medicine: ['ECG patterns', 'Endocrine syndromes', 'Rheumatology clues'],
  Surgery: ['Thyroid surgery', 'Shock', 'Acute abdomen'],
  Pediatrics: ['Growth milestones', 'Neonatal jaundice', 'Vaccination'],
  OBGYN: ['Labor management', 'Contraception', 'Gynecologic oncology'],
  Orthopedics: ['Nerve injuries', 'Fracture neck femur', 'Bone tumors'],
  Dermatology: ['Papulosquamous disorders', 'Vesiculobullous lesions', 'STI rashes'],
  Psychiatry: ['Mood disorders', 'Antipsychotics', 'Defense mechanisms'],
  Radiology: ['Contrast reactions', 'Classic X-ray signs', 'CT patterns'],
  Anesthesia: ['Spinal levels', 'Ventilator settings', 'Induction agents'],
};

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const pickWeighted = <T,>(items: Array<{ item: T; weight: number }>) => {
  const total = items.reduce((sum, x) => sum + x.weight, 0);
  let random = Math.random() * total;
  for (const entry of items) {
    random -= entry.weight;
    if (random <= 0) return entry.item;
  }
  return items[0].item;
};

const unique = <T,>(arr: T[]) => Array.from(new Set(arr));

const styleStem = (style: MCQ['style'], subject: Subject, topic: string): string => {
  if (style === 'clinical') return `A patient presents with a classic ${subject} clue linked to ${topic}. What is the single best next interpretation in NEET PG pattern?`;
  if (style === 'pyq') return `PYQ-style ${subject}: In repeatedly tested ${topic}, choose the most accurate statement likely asked in exam stems.`;
  if (style === 'integrated') return `Integrated NEET PG question: ${topic} bridges ${subject} with another system. Which option best connects mechanism and clinical clue?`;
  return `High-yield concept in ${subject} (${topic}): which statement is most accurate for active-recall revision?`;
};

export const generateSession = ({
  mode,
  subject,
  count,
  personalization,
}: {
  mode: 'mixed' | 'subject' | 'rapid-revision' | 'wrong-review';
  subject?: Subject;
  count: number;
  personalization: PersonalizationState;
}): MCQ[] => {
  const seen = new Set(personalization.seenSignatures.slice(-500));
  const weak = new Set(personalization.weakTopics);
  const strong = new Set(personalization.strongTopics);
  const rapidPool = new Set([...personalization.bookmarkedSignatures, ...personalization.wrongSignatures]);

  const topicItems = SUBJECTS.flatMap((s) => TOPIC_BANK[s].map((topic) => ({ subject: s, topic })));

  const session: MCQ[] = [];
  let attempts = 0;
  while (session.length < count && attempts < count * 20) {
    attempts += 1;
    const subjectChoice = mode === 'subject'
      ? (subject ?? 'Medicine')
      : pickWeighted(SUBJECTS.map((s) => ({ item: s, weight: weak.size ? TOPIC_BANK[s].filter((t) => weak.has(t)).length + 1 : 1 })));

    const topicChoice = mode === 'mixed'
      ? pickWeighted(topicItems.map((x) => ({ item: x, weight: weak.has(x.topic) ? 2.6 : strong.has(x.topic) ? 0.7 : 1.3 })))
      : { subject: subjectChoice, topic: pickWeighted(TOPIC_BANK[subjectChoice].map((t) => ({ item: t, weight: weak.has(t) ? 2.8 : strong.has(t) ? 0.6 : 1.4 }))) };

    const style = pick(STYLES);
    const signature = `${topicChoice.subject}|${topicChoice.topic}|${style}`;
    const shouldForceRapid = (mode === 'rapid-revision' || mode === 'wrong-review') && rapidPool.size > 0;

    if ((seen.has(signature) && Math.random() < 0.92 && !shouldForceRapid) || session.some((q) => q.signature === signature)) continue;

    const answerIndex = Math.floor(Math.random() * 4);
    const options = ['A', 'B', 'C', 'D'].map((opt, idx) => `${opt}. ${topicChoice.topic} ${style} angle ${idx + 1}`);
    const explanationVariant = Math.floor(Math.random() * 3) + 1;

    session.push({
      id: `${Date.now()}-${session.length}-${Math.random().toString(16).slice(2, 8)}`,
      signature,
      subject: topicChoice.subject,
      topic: topicChoice.topic,
      style,
      stem: styleStem(style, topicChoice.subject, topicChoice.topic),
      options,
      answerIndex,
      explanation: `Variant ${explanationVariant}: Option ${String.fromCharCode(65 + answerIndex)} aligns with core exam logic for ${topicChoice.topic}, emphasizing elimination and priority clues.`,
      wrongOptionRationales: options.map((_, idx) => idx === answerIndex
        ? 'Correct: this is the best match to the tested concept.'
        : `Option ${String.fromCharCode(65 + idx)} is distractor-level because one high-yield qualifier is mismatched.`),
      examPearl: `Pearl: For ${topicChoice.topic}, remember one hallmark finding + one look-alike exclusion point for rapid recalls.`,
    });
  }

  return session.length ? session : Array.from({ length: count }, (_, i) => ({
    id: `fallback-${Date.now()}-${i}`,
    signature: `fallback-${i}`,
    subject: subject ?? 'Medicine',
    topic: pick(TOPIC_BANK[subject ?? 'Medicine']),
    style: 'conceptual',
    stem: 'Fallback NEET PG concept question.',
    options: ['A. Option 1', 'B. Option 2', 'C. Option 3', 'D. Option 4'],
    answerIndex: 0,
    explanation: 'Fallback explanation.',
    wrongOptionRationales: ['Correct.', 'Wrong.', 'Wrong.', 'Wrong.'],
    examPearl: 'Pearl: Revise core point.',
  }));
};

export { SUBJECTS, unique };
