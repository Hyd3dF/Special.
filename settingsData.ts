import type { TranslationKey } from './i18n';

export type SettingsSectionId = 'profile' | 'social' | 'security' | 'theme' | 'language';
export type ThemeMode = 'art' | 'dark';

export const settingsSections: Array<{
  id: SettingsSectionId;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
}> = [
  {
    id: 'profile',
    titleKey: 'settingsProfileTitle',
    descriptionKey: 'settingsProfileDescription'
  },
  {
    id: 'social',
    titleKey: 'settingsSocialTitle',
    descriptionKey: 'settingsSocialDescription'
  },
  {
    id: 'security',
    titleKey: 'settingsSecurityTitle',
    descriptionKey: 'settingsSecurityDescription'
  },
  {
    id: 'theme',
    titleKey: 'settingsThemeTitle',
    descriptionKey: 'settingsThemeDescription'
  },
  {
    id: 'language',
    titleKey: 'settingsLanguageTitle',
    descriptionKey: 'settingsLanguageDescription'
  }
];

export const themeOptions: Array<{ id: ThemeMode; labelKey: TranslationKey }> = [
  { id: 'art', labelKey: 'settingsThemeArt' },
  { id: 'dark', labelKey: 'settingsThemeDark' }
];
