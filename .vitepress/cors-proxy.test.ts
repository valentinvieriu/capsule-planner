/* eslint-disable no-magic-numbers -- HTTP statuses. */
// The dev-only CORS proxy: where it sends a call, what it sends, and what the
// Browser gets back when the target cannot be reached.
import assert from "node:assert/strict";
import { createServer, type IncomingHttpHeaders, type Server } from "node:http";
import { test } from "vite-plus/test";
import { corsProxyHandler, proxyTarget, upstreamPath } from "./cors-proxy";

const listen = async (server: Server): Promise<number> => {
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    return typeof address === "object" && address !== null ? address.port : 0;
  },
  close = (server: Server): void => {
    server.closeAllConnections();
    server.close();
  };

test("the target comes from CORS_PROXY_URL, then the default local port", () => {
  assert.equal(proxyTarget({ CORS_PROXY_URL: "https://a.example" }), "https://a.example");
  assert.equal(proxyTarget({}), "http://127.0.0.1:6655");
});

test("a base path in the target goes before the request's path", () => {
  assert.equal(upstreamPath(new URL("https://a.example"), "/v1/models"), "/v1/models");
  assert.equal(upstreamPath(new URL("https://a.example/api/"), "/v1/models"), "/api/v1/models");
});

test("a call reaches the target with its path, body, and key, and none of the browser's origin", async () => {
  let seen: { url?: string; headers?: IncomingHttpHeaders; body?: string } = {};
  const target = createServer((request, response) => {
      let body = "";
      request.on("data", (chunk: Buffer) => {
        body += chunk.toString();
      });
      request.on("end", () => {
        seen = { url: request.url, headers: request.headers, body };
        response.writeHead(200, { "content-type": "text/event-stream" });
        response.end("data: one\n\ndata: two\n\n");
      });
    }),
    targetPort = await listen(target),
    proxy = createServer(corsProxyHandler(`http://127.0.0.1:${targetPort}/base`)),
    proxyPort = await listen(proxy);
  try {
    const answer = await fetch(`http://127.0.0.1:${proxyPort}/v1/chat/completions`, {
      method: "POST",
      headers: {
        authorization: "Bearer local",
        origin: "http://localhost:5173",
        "content-type": "application/json",
      },
      body: '{"stream":true}',
    });
    assert.equal(answer.status, 200);
    assert.equal(answer.headers.get("content-type"), "text/event-stream");
    assert.equal(await answer.text(), "data: one\n\ndata: two\n\n");
    assert.equal(seen.url, "/base/v1/chat/completions");
    assert.equal(seen.body, '{"stream":true}');
    assert.equal(seen.headers?.authorization, "Bearer local");
    assert.equal(seen.headers?.host, `127.0.0.1:${targetPort}`);
    assert.equal(seen.headers?.origin, undefined);
  } finally {
    close(proxy);
    close(target);
  }
});

test("a target that cannot be reached is a 502 that names it", async () => {
  const unused = createServer(),
    port = await listen(unused);
  close(unused);
  const proxy = createServer(corsProxyHandler(`http://127.0.0.1:${port}`)),
    proxyPort = await listen(proxy);
  try {
    const answer = await fetch(`http://127.0.0.1:${proxyPort}/v1/models`);
    assert.equal(answer.status, 502);
    assert.match(await answer.text(), /CORS proxy could not reach http:\/\/127\.0\.0\.1/u);
  } finally {
    close(proxy);
  }
});

test("only an http or https target is accepted", () => {
  assert.throws(() => corsProxyHandler("ftp://a.example"), /http or https/u);
});
