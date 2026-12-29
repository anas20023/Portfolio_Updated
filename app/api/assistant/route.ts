import { observe } from '@/lib/observe';
import { z } from 'zod';
import { allowRequest } from '@/lib/rate-limit';
import { portfolioEvidence } from '@/lib/assistant-evidence';
import { retrieve, type Evidence } from '@/lib/assistant';
import { configured, generateLines } from '@/lib/assistant-gemini';

const question = z.string().trim().min(1).max(450);
const input = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('ask'), question, previous: question.optional() }),
  z.object({ mode: z.literal('requirements'), job: z.string().trim().min(1).max(8000) }),
]);

async function readBody(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) return JSON.parse(text + decoder.decode());
    size += value.length;
    if (size > 32768) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, {stream: true});
  }
}

async function* answer(question: string, previous: string | undefined, signal: AbortSignal) {
  const { facts } = await portfolioEvidence();
  const ranked = retrieve(facts, question, previous);
  if (configured()) {
    const candidates = [...new Set([...ranked, ...facts])].slice(0, 18);
    const issued = new Set<Evidence>();
    try {
      const task = 'Pick up to three sources directly answering the question in context. Output only zero-based source indices, one integer per line. Return NONE if unsupported.';
      const sources = candidates.map(({title,text}, index) => ({ index, title, text: text.slice(0, 800) }));
      for await (const line of generateLines(task, { question, previous, sources }, signal)) {
        if (line === 'NONE' && !issued.size) return;
        const fact = /^\d+$/.test(line) && candidates[Number(line)];
        if (!fact || issued.has(fact)) continue;
        issued.add(fact);
        yield { fact, mode: 'Gemini source selection' };
        if (issued.size === 3) return;
      }
    } catch {
      if (signal.aborted) return;
    }
    if (issued.size) return;
  }
  for (const fact of ranked.slice(0, 3)) yield { fact, mode: 'Local portfolio search' };
}

async function handlePOST(request: Request) {
  if (!allowRequest(request, 'assistant', 10)) {
    return Response.json({ error: 'Too many requests. Try again in a minute.' }, { status: 429, headers: { 'Retry-After': '60' } });
  }
  const parsed = input.safeParse(await readBody(request).catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Please check the input length and try again.' }, { status: 400 });

  const data = parsed.data;
  if (data.mode === 'requirements') {
    const terms = new Set<string>();
    if (configured()) {
      try {
        const task = 'Extract up to 24 required technical skills and qualifications verbatim, one short exact quote per line. No bullets or explanations.';
        for await (const phrase of generateLines(task, data.job, request.signal)) {
          if (phrase && phrase.length <= 80 && data.job.includes(phrase)) terms.add(phrase);
          if (terms.size === 24) break;
        }
      } catch {
        // Keep the local comparison available even when generation fails.
      }
    }
    return Response.json({ terms: [...terms] }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const results = answer(data.question, data.previous, request.signal);
  const stream = new ReadableStream<string>({
    async pull(controller) {
      const { done, value } = await results.next();
      if (done) controller.close();
      else controller.enqueue(JSON.stringify(value) + '\n');
    },
    async cancel() { await results.return(undefined); },
  });
  return new Response(stream.pipeThrough(new TextEncoderStream()), {
    headers: { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' },
  });
}

export const POST = observe('/api/assistant', handlePOST);
