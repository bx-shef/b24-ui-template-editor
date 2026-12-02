export function editorProvider() {
  const kind = process.env.CHAT_PROVIDER || 'openai'
  return {
    apiKey: process.env.CHAT_API_KEY,
    token: process.env.CHAT_OPERATOR_TOKEN,
    model: process.env.CHAT_MODEL,
    baseURL: process.env.CHAT_BASE_URL || (kind === 'deepseek' ? 'https://api.deepseek.com/v1' : 'https://api.openai.com/v1')
  }
}
