import { defineConfig } from 'bumpp'

export default defineConfig({
  files: ['apps/**/*/package.json'],
  commit: true,
  tag: true,
  push: true,
})
