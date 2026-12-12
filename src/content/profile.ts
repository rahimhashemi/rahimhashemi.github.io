import { validateLinkedInProfileUrl } from '../lib/professional-links';

// Public professional information only. Do not add private contact or employer details.
export const professionalProfile = {
  name: 'Rahim Hashemi',
  role: 'Java Backend Engineer',
  github: 'https://github.com/rahimhashemi',
  // Set only after the owner confirms the exact URL and approves public display.
  linkedin: validateLinkedInProfileUrl('https://www.linkedin.com/in/rahim-hashemi-shahraki/'),
  description: 'Java backend engineer focused on digital banking, secure authentication, reactive APIs and resilient financial integrations.',
  introduction: 'I build secure, reliable backend systems for digital banking and financial services using Java, Spring Boot and reactive architectures. My focus is on complex integrations, authentication and operational reliability.',
  domains: ['Digital banking', 'Backend architecture', 'Application security'],
  knowsAbout: ['Java', 'Spring Boot', 'Digital banking', 'Reactive systems', 'Application security'],
  experienceAreas: [
    {
      label: 'Financial workflows',
      title: 'Banking & integrations',
      description: 'Backend APIs, payment integrations and distributed workflows with explicit validation and failure handling.',
      evidenceProjectId: 'coinscope',
      evidence: 'Independent product example: provider isolation, normalized market observations and freshness-aware cached reads.',
    },
    {
      label: 'Security & architecture',
      title: 'Secure, reactive services',
      description: 'Java, Spring WebFlux and Reactor, with attention to secure authentication, session lifecycle and data consistency.',
      evidenceProjectId: 'secure-auth-service',
      evidence: 'Public portfolio example: token rotation, revocable sessions and challenge-based MFA.',
    },
    {
      label: 'Reliability & delivery',
      title: 'Operational reliability',
      description: 'Automated tests, deployment workflows, service monitoring and investigation of integration failures.',
      evidenceProjectId: 'freelancehunter',
      evidence: 'Independent product example: optimistic versioning, atomic history updates and explicit failure handling.',
    },
  ],
  technicalToolkit: [
    { title: 'Backend & integration', items: 'Java · Spring Boot · WebFlux · Reactor · REST APIs' },
    { title: 'Security & consistency', items: 'Spring Security · Authentication · Sessions · PostgreSQL · IBM Db2 · Redis · Kafka' },
    { title: 'Reliability & delivery', items: 'Docker · Linux · Maven · GitHub Actions · GitLab CI · Splunk' },
    { title: 'Data & modeling', items: 'Python · Statistical modeling · Monte Carlo' },
  ],
  resumeProjectIds: ['coinscope', 'secure-auth-service', 'freelancehunter', 'champions-path'],
  collaborationTopics: ['Java & Spring backend systems', 'Financial API integrations', 'Authentication & application security', 'Architecture & reliability'],
};
