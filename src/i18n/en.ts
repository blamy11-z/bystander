export const en = {
  'app.name': 'Bystander',
  'app.tagline': 'Hands-free first aid coach',
  'home.emergency': 'Emergency',
  'home.emergencyHint': 'Say or tap what happened. I will guide you step by step.',
  'home.practice': 'Practice CPR',
  'home.video': 'Check a video',
  'home.settings': 'Settings',
  'home.install': 'Install on your phone',
  'home.disclaimer': 'Bystander helps you act until help arrives. It does not replace emergency services.',
  'testMode.banner': 'TEST MODE — calls are disabled',
} as const;

export type Key = keyof typeof en;
