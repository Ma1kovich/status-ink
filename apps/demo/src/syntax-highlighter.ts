import githubDark from '@shikijs/themes/github-dark';
import { createHighlighterCore, type LanguageInput } from '@shikijs/core';
import { createJavaScriptRegexEngine } from '@shikijs/engine-javascript';

export const supportedLanguages = ['typescript', 'tsx', 'vue', 'svelte'] as const;

export type CodeLanguage = (typeof supportedLanguages)[number];

const languageLoaders = {
  typescript: () => import('@shikijs/langs/typescript'),
  tsx: () => import('@shikijs/langs/tsx'),
  vue: () => import('@shikijs/langs/vue'),
  svelte: () => import('@shikijs/langs/svelte'),
} satisfies Record<CodeLanguage, () => Promise<{ default: LanguageInput }>>;

const highlighterPromise = createHighlighterCore({
  themes: [githubDark],
  langs: [],
  engine: createJavaScriptRegexEngine(),
});

export async function highlightCode(code: string, language: CodeLanguage): Promise<string> {
  const [highlighter, registration] = await Promise.all([
    highlighterPromise,
    languageLoaders[language](),
  ]);
  await highlighter.loadLanguage(registration.default);

  return highlighter.codeToHtml(code, {
    lang: language,
    theme: 'github-dark',
  });
}
