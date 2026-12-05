import app from '../server';
export default function handler(req: any, res: any) {
  const originalUrl = typeof req.url === 'string' && req.url ? req.url : '/';
  const queryIndex = originalUrl.indexOf('?');
  const pathname = queryIndex >= 0 ? originalUrl.slice(0, queryIndex) : originalUrl;
  const query = queryIndex >= 0 ? originalUrl.slice(queryIndex) : '';
  req.url = pathname === '/api/generate-spa-visual-prompts' || pathname.startsWith('/api/')
    ? `${pathname}${query}` : `/api${pathname === '/' ? '' : pathname}${query}`;
  return app(req, res);
}
