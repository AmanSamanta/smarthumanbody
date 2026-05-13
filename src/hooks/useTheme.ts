// ─────────────────────────────────────────────────────────────
//  useTheme — React hook for accessing the current app theme
// ─────────────────────────────────────────────────────────────

import { useColorScheme } from 'react-native';
import { useAppSelector } from '../store/hooks';
import { getTheme, AppTheme } from '../theme';

export const useTheme = (): AppTheme => {
  const { mode } = useAppSelector((state) => state.theme);
  const systemColorScheme = useColorScheme();

  let isDark = false;
  if (mode === 'dark') isDark = true;
  else if (mode === 'system') isDark = systemColorScheme === 'dark';

  return getTheme(isDark);
};
