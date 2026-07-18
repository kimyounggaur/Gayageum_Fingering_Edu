import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";

import worker from "../dist/server/index.js";

const clientRoot = fileURLToPath(new URL("../dist/client/", import.meta.url));

const MIME_TYPES = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml; charset=utf-8"],
  [".webmanifest", "application/manifest+json; charset=utf-8"],
  [".woff2", "font/woff2"],
]);

function toRequestHeaders(nodeHeaders) {
  const headers = new Headers();

  for (const [name, value] of Object.entries(nodeHeaders)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(name, item);
    } else if (typeof value === "string") {
      headers.set(name, value);
    }
  }

  return headers;
}

function toRequest(req) {
  const host = req.headers.host ?? "localhost";
  const protocol = req.headers["x-forwarded-proto"] ?? "https";
  const url = new URL(req.url ?? "/", `${protocol}://${host}`);
  const method = req.method ?? "GET";
  const body = method === "GET" || method === "HEAD" ? undefined : Readable.toWeb(req);

  return new Request(url, {
    body,
    duplex: body ? "half" : undefined,
    headers: toRequestHeaders(req.headers),
    method,
  });
}

function resolveClientFile(url) {
  let pathname;

  try {
    pathname = decodeURIComponent(new URL(url).pathname);
  } catch {
    return null;
  }

  const target = path.join(clientRoot, path.normalize(pathname).replace(/^[/\\]+/, ""));
  const relative = path.relative(clientRoot, target);

  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return target;
}

const assets = {
  async fetch(request) {
    const target = resolveClientFile(request.url);

    if (!target) {
      return new Response("Not Found", { status: 404 });
    }

    const fileInfo = await stat(target).catch(() => null);

    if (!fileInfo?.isFile()) {
      return new Response("Not Found", { status: 404 });
    }

    const body = await readFile(target);
    const contentType = MIME_TYPES.get(path.extname(target).toLowerCase());
    const headers = new Headers();

    if (contentType) headers.set("content-type", contentType);
    headers.set("cache-control", target.includes(`${path.sep}assets${path.sep}`)
      ? "public, max-age=31536000, immutable"
      : "public, max-age=0, must-revalidate");

    return new Response(body, { headers });
  },
};

function writeResponse(res, response) {
  res.statusCode = response.status;
  res.statusMessage = response.statusText;

  response.headers.forEach((value, name) => {
    res.setHeader(name, value);
  });
}

async function sendResponse(res, response) {
  writeResponse(res, response);

  if (!response.body) {
    res.end();
    return;
  }

  await new Promise((resolve, reject) => {
    Readable.fromWeb(response.body)
      .once("error", reject)
      .pipe(res)
      .once("error", reject)
      .once("finish", resolve);
  });
}

export default async function handler(req, res) {
  const waitUntilTasks = [];
  const request = toRequest(req);
  const assetResponse = await assets.fetch(request);

  if (assetResponse.status !== 404) {
    await sendResponse(res, assetResponse);
    return;
  }

  const response = await worker.fetch(request, { ASSETS: assets }, {
    passThroughOnException() {},
    waitUntil(task) {
      waitUntilTasks.push(Promise.resolve(task).catch(console.error));
    },
  });

  await sendResponse(res, response);
  await Promise.allSettled(waitUntilTasks);
}
