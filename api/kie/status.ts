function sendJson(res: any, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function maskKey(key: string) {
  return key.length <= 8 ? '••••••••••••••••' : `${key.slice(0, 3)}••••••••••••${key.slice(-3)}`;
}

function getTaskIdFromReq(req: any): string {
  if (typeof req.query?.taskId === 'string') return req.query.taskId.trim();
  try {
    const parsed = new URL(String(req.url || ''), 'https://localhost');
    return (parsed.searchParams.get('taskId') || '').trim();
  } catch {
    return '';
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { success: false, message: 'Method not allowed.' });
  }

  const h = req.headers?.['x-kie-api-key'];
  const key = String(Array.isArray(h) ? h[0] : h || process.env.KIE_AI_API_KEY || '').trim();
  const taskId = getTaskIdFromReq(req);

  if (taskId) {
    const task: Record<string, any> = {
      taskId,
      type: 'image',
      modelId: 'kie-task',
      status: 'PROCESSING',
      prompt: '',
      createdAt: Date.now(),
    };

    if (!key) {
      task.status = 'FAILED';
      task.error = 'Kie.ai API Key is not connected.';
      return sendJson(res, 200, task);
    }

    try {
      const upstream = await fetch(
        `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${key}`,
            'Accept': 'application/json',
          },
          signal: AbortSignal.timeout(15000),
        }
      );

      const rawText = await upstream.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (upstream.status === 401 || upstream.status === 403 || data?.code === 401 || data?.code === 403) {
        task.status = 'FAILED';
        task.error = 'Invalid Kie.ai API Key';
        task.completedAt = Date.now();
        return sendJson(res, 200, task);
      }

      if (!upstream.ok || (data?.code !== undefined && data.code !== 0 && data.code !== 200)) {
        task.status = 'FAILED';
        task.error = data?.msg || data?.message || `Kie.ai task status HTTP ${upstream.status}`;
        task.completedAt = Date.now();
        return sendJson(res, 200, task);
      }

      const providerData = data?.data;
      if (!providerData) {
        return sendJson(res, 200, task);
      }

      const state = String(providerData?.state || providerData?.status || '').toLowerCase();
      const successFlag = providerData?.successFlag;

      if (state === 'waiting' || state === 'queuing' || state === 'generating' || successFlag === 0) {
        return sendJson(res, 200, task);
      }

      if (state === 'fail' || state === 'failed' || successFlag === 2 || successFlag === 3) {
        task.status = 'FAILED';
        task.error = providerData?.failMsg || providerData?.failCode || providerData?.errorMessage || data?.msg || 'Kie.ai generation task failed.';
        task.completedAt = Date.now();
        return sendJson(res, 200, task);
      }

      let result: any = providerData?.resultJson;
      if (typeof result === 'string') {
        try {
          result = JSON.parse(result);
        } catch {
          result = null;
        }
      }

      const responseData = providerData?.response || result?.response || {};
      const resultUrl =
        responseData?.resultUrls?.[0] ||
        responseData?.result_urls?.[0] ||
        responseData?.fullResultUrls?.[0] ||
        responseData?.full_result_urls?.[0] ||
        result?.resultUrls?.[0] ||
        result?.result_urls?.[0] ||
        result?.resultUrl ||
        result?.videoUrl ||
        result?.url ||
        providerData?.resultUrls?.[0] ||
        providerData?.resultUrl ||
        providerData?.videoUrl;

      if ((state === 'success' || successFlag === 1 || resultUrl) && typeof resultUrl === 'string' && resultUrl) {
        task.status = 'SUCCESS';
        task.resultUrl = resultUrl;
        task.completedAt = Date.now();
        return sendJson(res, 200, task);
      }

      return sendJson(res, 200, task);
    } catch {
      return sendJson(res, 200, task);
    }
  }

  return sendJson(res, 200, {
    connected: Boolean(key),
    maskedKey: key ? maskKey(key) : null,
    source: process.env.KIE_AI_API_KEY && key === process.env.KIE_AI_API_KEY.trim() ? 'env' : 'user',
  });
}
