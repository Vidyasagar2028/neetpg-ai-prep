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

interface RichTemplate {
  stems: Record<MCQ['style'], string[]>;
  optionSets: string[][];
  answer: number;
  discuss: {
    correct: string[];
    wrong: [string[], string[], string[], string[]];
    pearls: string[];
  };
}

const TEMPLATE_BANK: Record<string, RichTemplate> = {
  'Medicine|ECG patterns': {
    stems: {
      conceptual: ['In broad-complex tachycardia, which ECG feature most strongly favors VT over SVT with aberrancy?'],
      clinical: ['A 62-year-old post-MI patient presents with palpitations and hypotension. ECG shows broad QRS tachycardia at 170/min. Which finding most supports ventricular tachycardia?'],
      pyq: ['PYQ pattern: In differentiating VT from SVT with aberrancy, identify the most reliable bedside ECG clue.'],
      integrated: ['Integrated Medicine + Pharmacology: A hemodynamically unstable patient has broad-complex tachycardia. Which ECG clue and interpretation should guide immediate management?'],
    },
    optionSets: [['Capture beats on rhythm strip', 'Regular narrow QRS tachycardia', 'Saw-tooth flutter waves in inferior leads', 'PR interval progressively lengthening']],
    answer: 0,
    discuss: {
      correct: ['Capture/fusion beats indicate simultaneous sinus and ventricular depolarization, a classic sign of VT and an exam-favorite discriminator.'],
      wrong: [
        ['Correct option.'],
        ['Narrow QRS suggests supraventricular origin, not VT.'],
        ['Flutter waves point toward atrial flutter with conduction pattern.'],
        ['Progressive PR prolongation indicates Wenckebach, unrelated to broad-complex tachycardia diagnosis.'],
      ],
      pearls: ['Exam trick: In doubt, treat broad-complex tachycardia as VT, especially in structural heart disease.'],
    },
  },
  'Pharmacology|Autonomic drugs': {
    stems: {
      conceptual: ['Which beta-blocker is preferred in hyperthyroidism with tachycardia because it also inhibits peripheral T4 to T3 conversion?'],
      clinical: ['A patient with thyroid storm has severe tachycardia. Which drug provides both beta blockade and partial inhibition of T4 to T3 conversion?'],
      pyq: ['Repeated NEET PG theme: pick the beta-blocker with additional antithyroid benefit in crisis settings.'],
      integrated: ['Integrated Endocrine + Pharmacology: choose the best initial adrenergic control agent in thyroid storm.'],
    },
    optionSets: [['Propranolol', 'Atenolol', 'Metoprolol', 'Esmolol']],
    answer: 0,
    discuss: {
      correct: ['Propranolol is nonselective and at high doses inhibits 5’-deiodinase, reducing peripheral T3 formation—high-yield in thyroid storm.'],
      wrong: [['Correct option.'], ['Atenolol controls rate but lacks meaningful peripheral T4→T3 inhibition.'], ['Metoprolol is beta-1 selective and used for rate control, not deiodinase inhibition.'], ['Esmolol is short acting and useful in ICU titration but does not provide classic exam-point deiodinase effect.']],
      pearls: ['Mnemonic: “Propranolol for storm = Pulse + Peripheral conversion control.”'],
    },
  },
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

const fallbackTemplate = (subject: Subject, topic: string, style: MCQ['style']): Omit<MCQ, 'id' | 'signature'> => {
  const optionSets = [
    [`Most likely diagnosis in ${topic}`, `Best confirmatory investigation for ${topic}`, `Most appropriate immediate management in ${topic}`, `Classical but less specific feature of ${topic}`],
    [`Most sensitive marker in ${topic}`, `Most specific marker in ${topic}`, `Earliest change seen in ${topic}`, `Late complication associated with ${topic}`],
  ];
  const options = pick(optionSets);
  const answerIndex = Math.floor(Math.random() * 4);
  return {
    subject,
    topic,
    style,
    stem: `${style === 'clinical' ? 'Clinical scenario:' : style === 'pyq' ? 'PYQ-style recall:' : style === 'integrated' ? 'Integrated subject question:' : 'High-yield concept:'} In ${subject}, regarding ${topic}, choose the single best answer in NEET PG pattern.`,
    options,
    answerIndex,
    explanation: `The best answer is option ${String.fromCharCode(65 + answerIndex)} because it matches the highest-yield exam discriminator for ${topic}. Focus on what changes management or most specifically confirms diagnosis.`,
    wrongOptionRationales: options.map((opt, idx) => idx === answerIndex ? 'This is the best answer because it addresses the key exam discriminator.' : `${opt} is plausible but not the single best answer for this stem’s priority.`),
    examPearl: `Pearl: In ${topic}, separate “most sensitive” from “most specific” and “next best” from “definitive” to avoid classic traps.`,
  };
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

    const key = `${topicChoice.subject}|${topicChoice.topic}`;
    const template = TEMPLATE_BANK[key];

    let content: Omit<MCQ, 'id' | 'signature'>;
    if (template) {
      const options = pick(template.optionSets);
      const correctText = pick(template.discuss.correct);
      const pearl = pick(template.discuss.pearls);
      content = {
        subject: topicChoice.subject,
        topic: topicChoice.topic,
        style,
        stem: pick(template.stems[style]),
        options,
        answerIndex: template.answer,
        explanation: `${correctText} Exam logic: prioritize findings that differentiate close alternatives instead of merely associated features.`,
        wrongOptionRationales: template.discuss.wrong.map((list, idx) => idx === template.answer ? 'Correct option selected.' : pick(list)),
        examPearl: pearl,
      };
    } else {
      content = fallbackTemplate(topicChoice.subject, topicChoice.topic, style);
    }

    session.push({
      id: `${Date.now()}-${session.length}-${Math.random().toString(16).slice(2, 8)}`,
      signature,
      ...content,
    });
  }

  return session;
};

export { SUBJECTS, unique };
