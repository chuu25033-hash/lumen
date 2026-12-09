export type BgTheme = 'warm-paper' | 'cool-mist' | 'soft-sage' | 'warm-sand';

export const BG_THEME_KEY = 'minimal_milestone_bg_theme';
export const DEFAULT_BG_THEME: BgTheme = 'warm-paper';

/** 実際の色は src/index.css の [data-bg] ブロックで CSS 変数として定義。ここは設定画面の見本用 */
export const BG_THEMES: { id: BgTheme; label: string; paper: string; line: string; quiet: string }[] = [
  { id: 'warm-paper', label: '生成り', paper: '#F2EFE9', line: '#E2DED5', quiet: '#E7E3DA' },
  { id: 'cool-mist', label: '霧', paper: '#ECEFF2', line: '#DCE1E7', quiet: '#E1E6EC' },
  { id: 'soft-sage', label: '若草', paper: '#ECF1EC', line: '#DCE4DC', quiet: '#E1E8E1' },
  { id: 'warm-sand', label: '夕暮れ', paper: '#EBE3D7', line: '#DCD2C4', quiet: '#E0D6C8' },
];

const isBgTheme = (v: unknown): v is BgTheme => BG_THEMES.some((t) => t.id === v);

export function loadBgTheme(): BgTheme {
  try {
    const v = localStorage.getItem(BG_THEME_KEY);
    return isBgTheme(v) ? v : DEFAULT_BG_THEME;
  } catch {
    return DEFAULT_BG_THEME;
  }
}

/** <html data-bg="..."> を切り替え、選択を保存する */
export function applyBgTheme(theme: BgTheme) {
  document.documentElement.dataset.bg = theme;
  // スマホのブラウザのアドレスバー色も背景に合わせる
  const paper = BG_THEMES.find((t) => t.id === theme)?.paper;
  if (paper) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper);
  localStorage.setItem(BG_THEME_KEY, theme);
}
