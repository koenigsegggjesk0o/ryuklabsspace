import { NextRequest, NextResponse } from 'next/server';

/**
 * Secure server-side proxy for Gemini AI API calls.
 * This keeps the API key on the server and never exposes it to the browser.
 */
export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }

    const body = await request.json();
    const { prompt, model = 'gemini-2.5-flash' } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Invalid prompt' }, { status: 400 });
    }

    // Rate limit: max 500 character prompt to prevent abuse
    if (prompt.length > 500) {
      return NextResponse.json({ error: 'Prompt too long' }, { status: 400 });
    }

    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    const text = response.text || '';
    return NextResponse.json({ text });
  } catch (err) {
    return NextResponse.json({ error: 'AI request failed' }, { status: 500 });
  }
}
