export default defineEventHandler(() => {
  const { open } = editorProvider()
  return { enabled: editorEnabled(), requiresToken: !open, publicAccess: open }
})
