/*
 * Site settings — the only file you should need to edit.
 * Loaded before script.js.
 */
window.PORTFOLIO_CONFIG = {
  /* AI answers for typed questions: the Worker's address ending in /ask, for example
     'https://portfolio-chat.YOUR-SUBDOMAIN.workers.dev/ask'. Empty = written answers only. */
  chat: { endpoint: 'https://portfolio-chat.chawla-saksham08.workers.dev/ask' },

  /* Dialogflow CX Messenger. Leave the YOUR_… placeholders to keep the built-in
     starter-question panel; set real IDs to load Google's live chat widget instead. */
  dialogflow: {
    projectId: 'YOUR_PROJECT_ID',
    agentId: 'YOUR_AGENT_ID',
    location: 'global',
    languageCode: 'en',
    scriptUrl: 'https://www.gstatic.com/dialogflow-console/fast/df-messenger/prod/v1/df-messenger.js',
    title: 'Ask the Dispatch',
    subtitle: "Questions about Saksham's work"
  },

  /* Masthead "Vol. VI · No. 6" = whole years of experience · extra months.
     Each stint is [start, end] as 'YYYY-MM'; end null = still there. */
  experience: [
    ['2018-06', '2019-07'], // Lucideus Technologies
    ['2021-06', null]       // Synopsys → Black Duck → UltraViolet Cyber
  ],

  contactEmail: 'chawla.saksham08@gmail.com',

  /* Starter questions for the built-in chat panel. Each answer can point to one
     or more sections: use a case-study id (F-01 … F-11) or an anchor id from
     index.html (job-…, edu-…, project-…, volunteering-…, cv, skills, off-cv, kind-words, contact, bylines, top). */
  starters: [
    { q: 'What roles is he suited for?',
      a: 'His experience points to application security and AI / LLM security work:\n- threat modelling\n- secure design review\n- architecture risk analysis\n- penetration testing\n\nHe is currently a Staff Consultant at UltraViolet Cyber.',
      sections: [['job-staff-consultant', 'Staff Consultant'], ['skills', 'Skills']] },
    { q: 'What is his biggest impact so far?',
      a: '- One highlight: four flaws chained into one exploit in a Fortune 100 bank’s payment settlement platform, demonstrated live to senior leadership and closed before go-live.\n- Another: AI-validated threat models delivered in one week instead of three.',
      sections: [['F-01', 'Four chained flaws'], ['F-02', 'Making AI threat models trustworthy']] },
    { q: 'What AI security work has he done?',
      a: 'He:\n- threat-modelled an airline’s GenAI platform, finding that a token meant only for agent configuration also opened the AI gateway\n- built a workflow that checks an AI threat-modelling tool’s claims against the client’s documents and code',
      sections: [['F-03', 'A token that opened the AI gateway'], ['F-02', 'Making AI threat models trustworthy']] },
    { q: 'Has he led a team?',
      a: 'Yes.\n\n- He gave technical oversight to 8 assessors across 100+ assessments, with zero missed SLAs and zero escalations, and has mentored junior assessors.\n- He currently oversees a team of 4 for the bank.',
      sections: [['F-04', 'Turning assessors into owners'], ['F-08', 'Mentoring a stuck colleague']] },
    { q: 'Is he open to relocation?',
      a: 'Yes, he is open to relocation. He is currently based in Bangalore, India.',
      sections: [['contact', 'Contact']] },
    { q: 'How do I get in touch?',
      a: 'Email chawla.saksham08@gmail.com, or find him on LinkedIn.',
      sections: [['contact', 'Contact']] } ],

  /* Extra written answers for the free-text box only (no chip). Same shape as starters.
     One shows when a typed question is identical to its `q`; all of them are also given
     to the AI as source material. */
  topics: [
    { q: 'Where does he work now?', a: 'Staff Consultant at UltraViolet Cyber, leading threat modelling, secure design review and architecture risk analysis for Bangalore delivery.',
      sections: [['job-staff-consultant', 'Staff Consultant']] },
    { q: 'What are his skills?', a: 'Application security, threat modelling, secure design review, penetration testing, vulnerability management, cloud security and AI / LLM security.',
      sections: [['skills', 'Skills']] },
    { q: 'Where has he worked?', a: 'UltraViolet Cyber (previously Synopsys and Black Duck) and, before that, Lucideus Technologies. The record has dates and highlights for each role.',
      sections: [['job-staff-consultant', 'Staff Consultant'], ['job-consultant', 'Consultant'], ['job-senior-associate', 'Senior Associate']] },
    { q: 'Where did he study?', a: 'B.Tech in Computer Science Engineering from Jaypee Institute of Information Technology, and graduate coursework at the University of Texas at Arlington.',
      sections: [['edu-btech', 'B.Tech'], ['edu-graduate-coursework', 'Graduate coursework']] },
    { q: 'Has he written anything?', a: 'He writes on Medium about security assessments, malware and building things. The posts are listed in the bylines.',
      sections: [['bylines', 'Bylines']] },
    { q: 'What else does he do?', a: 'Side projects, including OSS and job-radar, and volunteering with Mentors Without Borders.',
      sections: [['project-oss', 'OSS'], ['project-job-radar', 'job-radar'], ['volunteering-mentors-without-borders', 'Mentors Without Borders']] },
    { q: 'Who is he?', a: 'A security engineer focused on application and AI security. His current role and skills are linked below.',
      sections: [['job-staff-consultant', 'Staff Consultant'], ['skills', 'Skills']] }
  ]
};
