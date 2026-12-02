export default defineEventHandler(() => {
  const config = editorProvider()
  return { enabled: Boolean(config.apiKey && config.model && config.token) }
})
