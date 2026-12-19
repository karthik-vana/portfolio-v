// Buffer complete SSE lines across byte boundaries, including split UTF-8.
export async function readEvents(body, handle) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      buffer += decoder.decode(value, { stream: !done })
      const lines = buffer.split('\n')
      buffer = done ? '' : lines.pop()
      if (buffer.length > 65536) throw Error('Oversized event')
      for (const line of lines) {
        if (!line.startsWith('data:')) continue
        const data = line.slice(5).trim()
        if (data === '[DONE]') return
        if (data) handle(JSON.parse(data))
      }
      if (done) throw Error('Stream interrupted')
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
}
