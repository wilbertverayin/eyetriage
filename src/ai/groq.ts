import type { InputPart } from '@/ai/gemini';

const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b';

interface ChatCompletionResponse {
  choices?: { message?: { content?: string | null } }[];
  error?: { message?: string };
}

function toMessageContent(input: InputPart[], schema: object) {
  return [
    ...input.map((part) =>
      part.type === 'text'
        ? { type: 'text', text: part.text }
        : { type: 'image_url', image_url: { url: `data:${part.mime_type};base64,${part.data}` } }
    ),
    { type: 'text', text: `Reply with only a JSON object that matches this JSON schema:\n${JSON.stringify(schema)}` },
  ];
}

export async function generateJsonWithGroq<T>(apiKey: string, input: InputPart[], schema: object): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: toMessageContent(input, schema) }],
      response_format: { type: 'json_object' },
    }),
    cache: 'no-store',
  });

  const body = (await res.json().catch(() => ({}))) as ChatCompletionResponse;
  if (!res.ok) throw new Error(`Groq ${MODEL}: HTTP ${res.status} ${body.error?.message ?? ''}`.trim());

  const text = body.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error(`Groq ${MODEL} returned no output.`);
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Groq ${MODEL} returned output that is not valid JSON.`);
  }
}
