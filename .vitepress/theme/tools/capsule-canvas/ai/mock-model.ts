/* eslint-disable no-magic-numbers, no-ternary, one-var, sort-vars, max-statements, typescript/prefer-readonly-parameter-types, typescript/no-unsafe-type-assertion -- HTTP statuses, ports and delays; one handler for the test control routes; Node's mutable request and response; the SDK's JSON request. */
// The dev/test HTTP adapter for the same script the browser demo uses. Add it
// As a Custom provider at http://localhost:<port>/__mock-model/v1 (the dev
// Server mounts it), model "scripted".
// GET /__set?delay=900 changes its mode;
// GET /__log shows the last 40 requests. Runs alone or under VitePress.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import {
  SCRIPT_HEADER,
  scriptedReply,
  type ScriptedRequest,
  streamedReply,
} from "./scripted-model";

export { SCRIPTS } from "./scripted-model";

export interface Mode {
  // Milliseconds before the model answers.
  delay: number;
}

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
};

const send = (res: ServerResponse, status: number, body: unknown): void => {
  res.writeHead(status, { "content-type": "application/json", ...CORS });
  res.end(JSON.stringify(body));
};

// A streamed reply, one event every `gap` milliseconds, as a model sends it.
const stream = (res: ServerResponse, events: readonly string[], gap: number): void => {
  res.writeHead(200, { "content-type": "text/event-stream", ...CORS });
  const next = (at: number): void => {
    if (res.destroyed) {
      return;
    }
    const event = events[at];
    if (event === undefined) {
      res.end();
      return;
    }
    res.write(event);
    if (gap > 0) {
      setTimeout(() => {
        next(at + 1);
      }, gap);
    } else {
      next(at + 1);
    }
  };
  next(0);
};

export const mockModelHandler = (
  initial: Partial<Mode> = {},
): ((req: IncomingMessage, res: ServerResponse) => void) => {
  const mode: Mode = { delay: 900, ...initial },
    log: unknown[] = [];
  return (req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (req.method === "OPTIONS") {
      send(res, 204, {});
      return;
    }
    if (url.pathname === "/__set") {
      for (const [name, value] of url.searchParams) {
        Object.assign(mode, { [name]: name === "delay" ? Number(value) : value });
      }
      send(res, 200, mode);
      return;
    }
    if (url.pathname === "/__log") {
      send(res, 200, log.slice(-40));
      return;
    }
    if (url.pathname.endsWith("/models")) {
      send(res, 200, { object: "list", data: [{ id: "scripted", object: "model" }] });
      return;
    }
    if (!url.pathname.endsWith("/chat/completions")) {
      send(res, 404, { error: { message: "Not found." } });
      return;
    }
    let raw = "";
    req.on("data", (chunk: Buffer) => {
      raw += chunk.toString();
    });
    req.on("end", () => {
      const body = JSON.parse(raw) as ScriptedRequest,
        reply = scriptedReply(
          typeof req.headers[SCRIPT_HEADER] === "string" ? req.headers[SCRIPT_HEADER] : undefined,
          body,
        );
      log.push({ model: body.model, stream: body.stream === true, status: reply.status });
      setTimeout(() => {
        if (body.stream === true && reply.status === 200) {
          stream(res, streamedReply(reply), mode.delay > 0 ? 20 : 0);
        } else {
          send(res, reply.status, reply.body);
        }
      }, mode.delay);
    });
  };
};

export const createMockModel = (initial: Partial<Mode> = {}): Server =>
  createServer(mockModelHandler(initial));

if (import.meta.main) {
  const port = Number(process.env.PORT ?? "8787");
  createMockModel().listen(port, () => {
    // eslint-disable-next-line no-console -- The standalone server prints its address.
    console.log(`Scripted model on http://localhost:${port}/v1 (model "scripted")`);
  });
}
