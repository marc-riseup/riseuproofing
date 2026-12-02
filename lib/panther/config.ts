export const PANTHER_CONFIG = {
  brandName: 'RiseUp Panther v1.0',
  subtitle: 'Roofing & Vision Helper',
  modelId: 'claude-sonnet-5-5',
  anthropicVersion: '2026-10-21',
  avatar: {
    webp128: '/img/panther/panther-avatar-128.webp',
    webp256: '/img/panther/panther-avatar-256.webp',
    avif128: '/img/panther/panther-avatar-128.avif',
    avif256: '/img/panther/panther-avatar-256.avif',
    alt: 'RiseUp Panther v1.0 mascot wearing a Rise Up Roofing contractor hard-hat',
  },
  poweredBy: {
    label: 'Powered by Projekts',
    href: 'https://projektsvision.com/?utm_source=riseuprac.com&utm_medium=chatbot_widget&utm_campaign=riseup_panther_v1&utm_content=powered_by_footer',
  },
  starterChips: [
    {
      id: 'photo',
      label: 'Upload roof or leak photo',
      prompt: 'I want to share a roof or ceiling leak photo for a quick visual look.',
      opensFilePicker: true,
    },
    {
      id: 'ballpark',
      label: '10-sec ballpark price',
      prompt: 'Can you help me calculate a quick ballpark roof estimate for my ZIP code?',
      opensFilePicker: false,
    },
    {
      id: 'leak',
      label: 'Active ceiling leak help',
      prompt: 'I have an active roof or ceiling leak right now. What should I do first?',
      opensFilePicker: false,
    },
    {
      id: 'tile-relay',
      label: 'Tile relay vs. full replacement',
      prompt: 'When does a San Diego tile roof qualify for lift-and-relay instead of full replacement?',
      opensFilePicker: false,
    },
  ] as const,
} as const;
