import { describe, expect, it, vi } from "vitest";
import { createResumableModelStream } from "./modelDownload";

const url = "https://example.test/model";

function partialResponse(bytes: number[], start: number, end: number, total: number) {
  return new Response(new Uint8Array(bytes), {
    status: 206,
    headers: { "Content-Range": `bytes ${start}-${end}/${total}` },
  });
}

async function consume(stream: ReadableStream<Uint8Array>) {
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function fakeCache() {
  const entries = new Map<string, Response>();
  return {
    entries,
    match: vi.fn(async (request: Request) => entries.get(request.url)?.clone()),
    put: vi.fn(async (request: Request, response: Response) => { entries.set(request.url, response.clone()); }),
    delete: vi.fn(async (request: Request) => entries.delete(request.url)),
  };
}

describe("resumable model download", () => {
  it("requests parallel byte ranges and emits the complete model in order", async () => {
    const ranges: string[] = [];
    const bytes = await consume(createResumableModelStream({
      url,
      totalBytes: 8,
      chunkBytes: 4,
      concurrency: 2,
      retryBaseMs: 0,
      fetcher: vi.fn(async (_input, init) => {
        const range = new Headers(init?.headers).get("Range")!;
        ranges.push(range);
        const [, startText, endText] = range.match(/bytes=(\d+)-(\d+)/)!;
        const start = Number(startText);
        const end = Number(endText);
        return partialResponse(Array.from({ length: end - start + 1 }, (_, i) => start + i), start, end, 8);
      }) as typeof fetch,
    }));

    expect([...bytes]).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(ranges.sort()).toEqual(["bytes=0-3", "bytes=4-7"]);
  });

  it("retries a truncated response from the exact next byte", async () => {
    const ranges: string[] = [];
    const fetcher = vi.fn(async (_input, init) => {
      const range = new Headers(init?.headers).get("Range")!;
      ranges.push(range);
      if (ranges.length === 1) return partialResponse([10, 11], 0, 3, 4);
      return partialResponse([12, 13], 2, 3, 4);
    }) as typeof fetch;

    const bytes = await consume(createResumableModelStream({ url, totalBytes: 4, chunkBytes: 4, concurrency: 1, retryBaseMs: 0, fetcher }));
    expect([...bytes]).toEqual([10, 11, 12, 13]);
    expect(ranges).toEqual(["bytes=0-3", "bytes=2-3"]);
  });

  it("rejects a server that ignores byte ranges", async () => {
    const fetcher = vi.fn(async () => new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 })) as typeof fetch;
    await expect(consume(createResumableModelStream({ url, totalBytes: 4, chunkBytes: 4, concurrency: 1, retryBaseMs: 0, fetcher }))).rejects.toThrow("HTTP 200");
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it("reuses cached chunks and persists newly downloaded chunks", async () => {
    const cache = fakeCache();
    const cachedKey = `${url}?__neh_part=0`;
    cache.entries.set(cachedKey, new Response(new Uint8Array([1, 2, 3, 4])));
    const fetcher = vi.fn(async () => partialResponse([5, 6, 7, 8], 4, 7, 8)) as typeof fetch;

    const bytes = await consume(createResumableModelStream({ url, totalBytes: 8, chunkBytes: 4, concurrency: 2, retryBaseMs: 0, cache, fetcher }));
    expect([...bytes]).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(cache.put).toHaveBeenCalledTimes(1);
    expect(cache.entries.has(`${url}?__neh_part=1`)).toBe(true);
  });

  it("reuses every cached model chunk without making a network request", async () => {
    const cache = fakeCache();
    cache.entries.set(`${url}?__neh_part=0`, new Response(new Uint8Array([1, 2, 3, 4])));
    cache.entries.set(`${url}?__neh_part=1`, new Response(new Uint8Array([5, 6, 7, 8])));
    const fetcher = vi.fn() as typeof fetch;
    const progress: Array<{ cachedBytes: number; networkBytes: number }> = [];

    const bytes = await consume(createResumableModelStream({
      url,
      totalBytes: 8,
      chunkBytes: 4,
      concurrency: 2,
      cache,
      fetcher,
      onProgress: ({ cachedBytes, networkBytes }) => progress.push({ cachedBytes, networkBytes }),
    }));

    expect([...bytes]).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(fetcher).not.toHaveBeenCalled();
    expect(progress.some((sample) => sample.cachedBytes === 8 && sample.networkBytes === 0)).toBe(true);
  });

  it("rejects a mismatched Content-Range", async () => {
    const fetcher = vi.fn(async () => partialResponse([1, 2, 3, 4], 1, 4, 5)) as typeof fetch;
    await expect(consume(createResumableModelStream({ url, totalBytes: 4, chunkBytes: 4, concurrency: 1, retryBaseMs: 0, fetcher }))).rejects.toThrow("byte aralığını doğrulayamadı");
  });
});
