export const APP_CONFIG = {
  eventTitle: 'فعالية الترحيب بطلاب السنة الأولى',
  welcomeText: 'بداية جديدة… بطريقتك أنت!',
  characterRenderMode: 'ILLUSTRATED', // ILLUSTRATED | SVG (legacy PNG layer coordinates)
  deliveryMode: 'LOCAL_LAN', // LOCAL_LAN | CLOUDINARY
  localBaseUrl: '', // Optional public origin, e.g. http://192.168.1.10:8000
  cloudinary: { cloudName: '', uploadPreset: '' },
  inactivitySeconds: 60,
  countdownSeconds: 5,
  uploadTimeoutMs: 15000,
  jpegQuality: 0.88,
  maxNameLength: 24,
  brand: { blue: '#4685FF', teal: '#6746E8', aqua: '#20E2E8', purple: '#6746E8', violet: '#A46EFA', pink: '#DF55DA' },
};
