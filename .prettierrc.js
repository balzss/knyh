const prettierRules = {
  semi: false,
  singleQuote: true,
  trailingComma: 'es5',
  tabWidth: 2,
  arrowParens: 'always',
  printWidth: 100,
  overrides: [{ files: ['*.ts', '*.tsx'], options: { parser: 'typescript' } }],
}
export default prettierRules
