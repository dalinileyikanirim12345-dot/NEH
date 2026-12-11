export type ModelDownloadProgress = {
  downloadedBytes: number;
  totalBytes: number;
  cachedBytes: number;
  networkBytes: number;
  speedBytesPerSecond?: number;
  etaSeconds?: number;
};

type CacheLike = Pick<Cache, "match" | "put" | "delete">;
type Options = {
  url: string;
  totalBytes: number;
  chunkBytes?: number;
  concurrency?: number;
  cache?: CacheLike;
  fetcher?: typeof fetch;
  onProgress?: (progress: ModelDownloadProgress) => void;
  idleTimeoutMs?: number;
  retryBaseMs?: number;
};

const RETRIES = 4;
const RETRY_BASE_MS = 700;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createResumableModelStream({
  url,
  totalBytes,
  chunkBytes = 8 * 1024 * 1024,
  concurrency = 4,
  cache,
  fetcher = fetch,
  onProgress,
  idleTimeoutMs = 45_000,
  retryBaseMs = RETRY_BASE_MS,
}: Options): ReadableStream<Uint8Array> {
  const chunkCount = Math.ceil(totalBytes / chunkBytes);
  const inFlightBytes = new Map<number, number>();
  let completedBytes = 0;
  let cachedBytes = 0;
  let networkBytes = 0;
  let lastSampleBytes = 0;
  let lastSampleAt = performance.now();
  let sampledSpeed: number | undefined;
  let nextChunk = 0;
  let queuedChunks: Uint8Array[] = [];
  let queuedChunkIndex = 0;

  const report = (force = false) => {
    const now = performance.now();
    const elapsed = (now - lastSampleAt) / 1000;
    if (force || elapsed >= 0.4) {
      const recentBytes = networkBytes - lastSampleBytes;
      if (elapsed > 0) sampledSpeed = recentBytes / elapsed;
      lastSampleBytes = networkBytes;
      lastSampleAt = now;
    }
    const activeBytes = Array.from(inFlightBytes.values()).reduce((sum, count) => sum + count, 0);
    const downloadedBytes = Math.min(totalBytes, completedBytes + activeBytes);
    const remaining = sampledSpeed && sampledSpeed > 0 ? (totalBytes - downloadedBytes) / sampledSpeed : undefined;
    onProgress?.({
      downloadedBytes,
      totalBytes,
      cachedBytes,
      networkBytes,
      speedBytesPerSecond: sampledSpeed,
      etaSeconds: remaining !== undefined && remaining >= 0 && remaining < 7 * 86_400 ? remaining : undefined,
    });
  };

  const requestForChunk = (index: number) => new Request(`${url}${url.includes("?") ? "&" : "?"}__neh_part=${index}`);

  const loadChunk = async (index: number): Promise<Uint8Array> => {
    const start = index * chunkBytes;
    const end = Math.min(totalBytes - 1, start + chunkBytes - 1);
    const expectedBytes = end - start + 1;
    const cacheRequest = requestForChunk(index);

    if (cache) {
      try {
        const cached = await cache.match(cacheRequest);
        if (cached) {
          const bytes = new Uint8Array(await cached.arrayBuffer());
          if (bytes.byteLength === expectedBytes) {
            completedBytes += bytes.byteLength;
            cachedBytes += bytes.byteLength;
            report(true);
            return bytes;
          }
          await cache.delete?.(cacheRequest).catch(() => undefined);
        }
      } catch { /* Continue with the network when the browser cache is unavailable. */ }
    }

    const parts: Uint8Array[] = [];
    let receivedBytes = 0;
    let lastError: unknown;
    for (let attempt = 0; attempt < RETRIES && receivedBytes < expectedBytes; attempt += 1) {
      const controller = new AbortController();
      let idleTimer: ReturnType<typeof setTimeout> | undefined;
      let idle = false;
      const resetIdleTimer = () => {
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          idle = true;
          controller.abort();
        }, idleTimeoutMs);
      };

      try {
        resetIdleTimer();
        const rangeStart = start + receivedBytes;
        const response = await fetcher(url, {
          method: "GET",
          headers: { Range: `bytes=${rangeStart}-${end}` },
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status !== 206) {
          await response.body?.cancel().catch(() => undefined);
          throw new Error(`Sunucu parçalı indirmeye HTTP ${response.status} yanıtı verdi.`);
        }
        const contentRange = response.headers.get("content-range");
        const rangeMatch = contentRange?.match(/^bytes (\d+)-(\d+)\/(\d+|\*)$/i);
        if (!rangeMatch || Number(rangeMatch[1]) !== rangeStart || Number(rangeMatch[2]) !== end || (rangeMatch[3] !== "*" && Number(rangeMatch[3]) !== totalBytes)) {
          await response.body?.cancel().catch(() => undefined);
          throw new Error("Model sunucusu istenen byte aralığını doğrulayamadı.");
        }
        if (!response.body) throw new Error("Model yanıtı akış içermiyor.");
        const reader = response.body.getReader();
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (!value?.byteLength) continue;
            resetIdleTimer();
            if (receivedBytes + value.byteLength > expectedBytes) throw new Error("Model parçası beklenenden büyük geldi.");
            parts.push(value);
            receivedBytes += value.byteLength;
            networkBytes += value.byteLength;
            inFlightBytes.set(index, receivedBytes);
            report();
          }
        } finally {
          if (idleTimer) clearTimeout(idleTimer);
          idleTimer = undefined;
          reader.releaseLock();
        }
        if (receivedBytes !== expectedBytes) throw new Error(`Model parçası eksik geldi (${receivedBytes}/${expectedBytes} byte).`);
      } catch (error) {
        lastError = idle ? new Error("Model aktarımı 45 saniye boyunca ilerlemedi; aynı parçaya kaldığı yerden yeniden bağlanılıyor.") : error;
        if (idleTimer) clearTimeout(idleTimer);
        inFlightBytes.set(index, receivedBytes);
        report(true);
        if (attempt + 1 < RETRIES && receivedBytes < expectedBytes) {
          await wait(retryBaseMs * (2 ** attempt));
        }
      }
    }

    inFlightBytes.delete(index);
    if (receivedBytes !== expectedBytes) {
      report(true);
      throw new Error(`Modelin ${index + 1}/${chunkCount}. parçası indirilemedi. ${lastError instanceof Error ? lastError.message : String(lastError ?? "Bağlantı hatası")}`);
    }

    const result = new Uint8Array(expectedBytes);
    let offset = 0;
    for (const part of parts) {
      result.set(part, offset);
      offset += part.byteLength;
    }
    completedBytes += result.byteLength;
    report(true);

    if (cache) {
      try {
        await cache.put(cacheRequest, new Response(result.slice(), { headers: { "Content-Type": "application/octet-stream" } }));
      } catch { /* A full/disabled cache must not block using the downloaded model. */ }
    }
    return result;
  };

  const fillNextBatch = async () => {
    const first = nextChunk;
    const last = Math.min(chunkCount, first + Math.max(1, concurrency));
    if (first >= last) return;
    nextChunk = last;
    queuedChunks = await Promise.all(Array.from({ length: last - first }, (_, offset) => loadChunk(first + offset)));
    queuedChunkIndex = 0;
  };

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        if (queuedChunkIndex >= queuedChunks.length) {
          queuedChunks = [];
          queuedChunkIndex = 0;
          if (nextChunk >= chunkCount) {
            controller.close();
            return;
          }
          await fillNextBatch();
        }
        controller.enqueue(queuedChunks[queuedChunkIndex++]);
        if (queuedChunkIndex >= queuedChunks.length && nextChunk >= chunkCount) controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
    cancel() {
      queuedChunks = [];
    },
  });
}
