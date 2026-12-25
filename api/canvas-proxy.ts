function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '[::1]' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      baseUrl?: string;
      token?: string;
      path?: string;
    };

    const baseUrlRaw = (body.baseUrl || '').trim().replace(/\/+$/, '');
    const token = (body.token || '').trim();
    const path = (body.path || '').trim();

    if (!baseUrlRaw || !token || !path) {
      return Response.json(
        { error: 'Missing baseUrl, token, or path' },
        { status: 400 }
      );
    }

    let base: URL;
    try {
      base = new URL(baseUrlRaw);
    } catch {
      return Response.json({ error: 'Invalid Canvas URL' }, { status: 400 });
    }

    if (base.protocol !== 'https:' || isBlockedHost(base.hostname)) {
      return Response.json(
        { error: 'Canvas URL must be a public https:// domain' },
        { status: 400 }
      );
    }

    if (!/^\/api\/v1\/courses(\/|$|\?)/.test(path)) {
      return Response.json(
        { error: 'Only read-only Canvas courses/assignments paths are allowed' },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${base.origin}${path}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Canvas proxy error:', err);
    return Response.json(
      {
        error: err instanceof Error ? err.message : 'Unable to reach Canvas server',
      },
      { status: 502 }
    );
  }
}
