// import { coachPrompt } from "@/app/api/ai/AiCoachPrompt";
// import { recoveryScoreAnswer } from "@/app/api/ai/DetermAnswrs";

function sanitizeInput(input: string, maxLength = 300) {
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\\/g, '&#92;');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, history } = body;

    const sanitizedMessage = sanitizeInput(message);

    const safeHistory = Array.isArray(history)
      ? history.slice(-8).map((h: any) => ({
          role: h.role,
          content: sanitizeInput(h.content || ''),
        }))
      : [];

    const systemMessage = `
        `;

    // timeout 8sec
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'mistral-small-latest',
        messages: [
          { role: 'system', content: systemMessage },
          ...safeHistory,
          { role: 'user', content: sanitizedMessage },
        ],
        temperature: 0.3,
        max_tokens: 3000,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      console.error('API error:', response.status, await response.text());
      return new Response('API error', { status: response.status });
    }

    const data = await response.json();
    return Response.json({
      reply: data.choices?.[0]?.message?.content || 'Pas de réponse',
    });
  } catch (err: any) {
    if (err.name === 'AbortError') {
      console.warn('AI timeout');
      return new Response('AI timeout', { status: 504 });
    }
    console.error('Server error:', err);
    return new Response('Server error', { status: 500 });
  }
}
