import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enCommon from '@/assets/locales/en/common.json';
import arCommon from '@/assets/locales/ar/common.json';

i18n.use(initReactI18next).init({
  resources: {
    en: { common: enCommon },
    ar: { common: arCommon },
  },
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
