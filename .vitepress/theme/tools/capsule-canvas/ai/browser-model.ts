/* eslint-disable no-magic-numbers, one-var, sort-vars, typescript/prefer-readonly-parameter-types -- A short demo delay and HTTP statuses; request steps are kept in order; fetch uses the platform's mutable types. */
// A fetch adapter local to the Demo provider's SDK instance. It never replaces
// global fetch and never sends a request, even if someone changes the
// Provider's base URL.
import {
  SCRIPT_HEADER,
  scriptedReply,
  type ScriptedRequest,
  streamedReply,
} from "./scripted-model";

const wait = async (ms: number, signal: AbortSignal): Promise<void> => {
  signal.throwIfAborted();
  await new Promise<void>((resolve, reject) => {
    const stopped = (): void => {
      clearTimeout(timer);
      const reason: unknown = signal.reason;
      if (reason instanceof Error) {
        reject(reason);
      } else {
        reject(new DOMException("The demo request was stopped.", "AbortError"));
      }
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stopped);
      resolve();
    }, ms);
    signal.addEventListener("abort", stopped, { once: true });
  });
  signal.throwIfAborted();
};

// The time between two streamed parts, so the UI shows the demo at work.
const PART_MS = 20;

// A streamed reply, one event at a time; a stop ends it as it would a model's.
const streamed = (events: readonly string[], gap: number, signal: AbortSignal): Response => {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for (const event of events) {
            if (gap > 0) {
              // eslint-disable-next-line no-await-in-loop -- One event after the other, as a model sends them.
              await wait(gap, signal);
            }
            controller.enqueue(encoder.encode(event));
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    }),
    { status: 200, headers: { "content-type": "text/event-stream" } },
  );
};

export const demoFetch =
  (delay = 350): typeof fetch =>
  async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const request = new Request(input, init);
    await wait(delay, request.signal);
    if (request.method !== "POST" || !new URL(request.url).pathname.endsWith("/chat/completions")) {
      return Response.json(
        { error: { message: "The demo supports chat completions only." } },
        { status: 404 },
      );
    }
    // eslint-disable-next-line typescript/no-unsafe-type-assertion -- This provider receives the AI SDK's own JSON request.
    const body = (await request.json()) as ScriptedRequest,
      reply = scriptedReply(request.headers.get(SCRIPT_HEADER), body);
    if (body.stream === true && reply.status === 200) {
      return streamed(streamedReply(reply), delay > 0 ? PART_MS : 0, request.signal);
    }
    return Response.json(reply.body, { status: reply.status });
  };
