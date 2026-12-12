import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

const TOOL_DIRECTIVE =
  /^\s*(eslint(-disable|-enable)?\b|global\s|globals\s|exported\s|@ts-(expect-error|ignore|nocheck|check)\b|@vitest-environment\s|prettier-ignore\b|\/\s*<reference\s|[#@]__(PURE|NO_SIDE_EFFECTS)__)/

const noComments = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow comments. Record decisions in docs/adr; tool directives are allowed.',
    },
    messages: {
      comment:
        'Comments are not allowed. Make the code say it, or record the decision in docs/adr. See the delete-comment skill.',
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === 'Shebang') continue
          if (TOOL_DIRECTIVE.test(comment.value)) continue
          context.report({ loc: comment.loc, messageId: 'comment' })
        }
      },
    }
  },
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    ignores: ['src/components/ui/**'],
    plugins: { local: { rules: { 'no-comments': noComments } } },
    rules: { 'local/no-comments': 'error' },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'drizzle/**',
    'next-env.d.ts',
  ]),
])

export default eslintConfig
