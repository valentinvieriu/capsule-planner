import {
  request as httpRequest,
  type IncomingHttpHeaders,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { request as httpsRequest } from "node:https";

const BAD_GATEWAY = 502,
  // A local model proxy.
  DEFAULT_TARGET = "http://127.0.0.1:6655",
  // What a browser says about where a call comes from. The target gets a call from
  // The dev server, so a target that checks origins does not refuse it.
  BROWSER_ONLY = ["origin", "referer", "sec-fetch-site", "sec-fetch-mode", "sec-fetch-dest"];

// A dev-only CORS proxy: `/__cors-proxy/*` goes to one model endpoint, so the browser
// Calls the dev server's own origin and makes no CORS check. For a server that sends
// No CORS headers (a remote inference server). Requests and
// Streamed responses pass through unchanged. The target is CORS_PROXY_URL, read when the dev server starts: http or https, with an optional
// Base path that goes before the request's own.
export const proxyTarget = (env: Readonly<Record<string, string | undefined>> = process.env) =>
  env.CORS_PROXY_URL ?? DEFAULT_TARGET;

// The path at the target: its base path, then the request's.
export const upstreamPath = (target: URL, path: string): string =>
  `${target.pathname.replace(/\/+$/u, "")}${path}`;

// The request's headers as the target gets them: its own host, and none of the browser's.
export const upstreamHeaders = (
  headers: Readonly<IncomingHttpHeaders>,
  target: URL,
): IncomingHttpHeaders => {
  const sent: IncomingHttpHeaders = { ...headers, host: target.host };
  for (const name of BROWSER_ONLY) {
    delete sent[name];
  }
  return sent;
};

export const corsProxyHandler = (
  targetUrl: string = proxyTarget(),
): ((req: IncomingMessage, res: ServerResponse) => void) => {
  const target = new URL(targetUrl);
  if (target.protocol !== "http:" && target.protocol !== "https:") {
    throw new Error(`CORS_PROXY_URL must be an http or https URL, not "${targetUrl}".`);
  }
  const send = target.protocol === "https:" ? httpsRequest : httpRequest;
  // eslint-disable-next-line typescript/prefer-readonly-parameter-types -- Node defines these types.
  return (req, res) => {
    // The mount point is already stripped from `req.url`.
    const upstream = send(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        ...(target.port === "" ? {} : { port: target.port }),
        path: upstreamPath(target, req.url ?? "/"),
        method: req.method,
        headers: upstreamHeaders(req.headers, target),
      },
      (up) => {
        res.writeHead(up.statusCode ?? BAD_GATEWAY, up.headers);
        up.pipe(res);
      },
    );
    upstream.on("error", (error) => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      res
        .writeHead(BAD_GATEWAY, { "Content-Type": "text/plain" })
        .end(`CORS proxy could not reach ${target.origin}: ${error.message}`);
    });
    // A stopped ask stops the call at the target too.
    res.on("close", () => {
      if (!res.writableFinished) {
        upstream.destroy();
      }
    });
    req.pipe(upstream);
  };
};
