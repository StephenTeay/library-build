export interface VerificationResult {
  url: string;
  ok: boolean;
  status: number;
  contentType?: string;
  error?: string;
}

const DEFAULT_HEADERS = {
  'User-Agent': 'FSS-IB-E-Library/1.0 (Academic Link Integrity Verifier; mailto:library@fss.edu.ng)',
  'Accept': '*/*',
};

/**
 * Performs a live network check on a URL.
 * Returns ok=true ONLY if the server responds with HTTP 200..299.
 */
export async function verifyUrl(url: string, timeoutMs = 8000): Promise<VerificationResult> {
  if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
    return { url, ok: false, status: 400, error: 'Invalid URL protocol' };
  }

  try {
    let response = await fetch(url, {
      method: 'HEAD',
      headers: DEFAULT_HEADERS,
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    });

    // Some servers (e.g. GitHub raw, arXiv, OpenML) reject HEAD with 405/403, so fall back to partial GET
    if (response.status === 405 || response.status === 403 || response.status === 400) {
      response = await fetch(url, {
        method: 'GET',
        headers: {
          ...DEFAULT_HEADERS,
          Range: 'bytes=0-512',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(timeoutMs),
      });
    }

    const ok = response.status >= 200 && response.status < 300;
    const contentType = response.headers.get('content-type') || undefined;

    // Close/cancel body stream to avoid resource leaks
    try {
      await response.body?.cancel();
    } catch {
      // ignore
    }

    return {
      url,
      ok,
      status: response.status,
      contentType,
    };
  } catch (err: any) {
    return {
      url,
      ok: false,
      status: 0,
      error: err?.message || 'Network timeout or connection error',
    };
  }
}

/**
 * Verifies a batch of URLs with bounded concurrency.
 */
export async function verifyUrlBatch(
  urls: string[],
  concurrency = 8
): Promise<Map<string, VerificationResult>> {
  const results = new Map<string, VerificationResult>();
  const uniqueUrls = Array.from(new Set(urls));

  for (let i = 0; i < uniqueUrls.length; i += concurrency) {
    const chunk = uniqueUrls.slice(i, i + concurrency);
    const chunkResults = await Promise.all(chunk.map((u) => verifyUrl(u)));
    for (const res of chunkResults) {
      results.set(res.url, res);
    }
  }

  return results;
}
