import { randomUUID } from 'node:crypto';
import {
  isStudioAuthorized,
  sendMethodNotAllowed,
  type ApiRequest,
  type ApiResponse,
} from '../src/server/studioApi';

export const config = { api: { bodyParser: { sizeLimit: '4.5mb' } } };

const BUCKET = 'brandas-wrapped-media';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (!isStudioAuthorized(req)) {
    res.status(401).json({ error: 'Studio session expired. Unlock the Studio again.' });
    return;
  }

  const baseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
  if (!baseUrl || !serviceKey) {
    res.status(503).json({ error: 'Supabase server configuration is missing.' });
    return;
  }

  if (req.method === 'POST') {
    try {
      const body = req.body || {};
      const storyId = String(body.storyId || 'general').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || 'general';
      const folder = String(body.folder || 'brand');
      const mimeType = String(body.contentType || '');
      const encoded = String(body.base64 || '');
      if (!['brand', 'logo', 'personal', 'chapters'].includes(folder) || !['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
        res.status(400).json({ error: 'A supported image and media folder are required.' });
        return;
      }
      const buffer = Buffer.from(encoded, 'base64');
      if (!buffer.length || buffer.length > 3 * 1024 * 1024) {
        res.status(400).json({ error: 'Optimized images must be under 3 MB. Choose a smaller image.' });
        return;
      }
      const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
      const path = 'stories/' + storyId + '/' + folder + '/' + Date.now() + '_' + randomUUID() + '.' + ext;
      const upload = await fetch(baseUrl + '/storage/v1/object/' + BUCKET + '/' + path, {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          Authorization: 'Bearer ' + serviceKey,
          'Content-Type': mimeType,
          'Cache-Control': 'public,max-age=31536000',
          'x-upsert': 'false',
        },
        body: buffer,
      });
      if (!upload.ok) {
        const message = await upload.text();
        throw new Error(message || 'Supabase Storage upload failed.');
      }
      res.status(200).json({
        url: baseUrl + '/storage/v1/object/public/' + BUCKET + '/' + path,
        path,
      });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Image upload failed.' });
    }
    return;
  }

  if (req.method === 'DELETE') {
    const path = String(req.body?.path || '');
    if (!path || path.includes('..') || path.startsWith('/')) {
      res.status(400).json({ error: 'Invalid media path.' });
      return;
    }
    const response = await fetch(baseUrl + '/storage/v1/object/' + BUCKET, {
      method: 'DELETE',
      headers: {
        apikey: serviceKey,
        Authorization: 'Bearer ' + serviceKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prefixes: [path] }),
    });
    if (!response.ok && response.status !== 404) {
      res.status(500).json({ error: 'Could not delete the stored image.' });
      return;
    }
    res.status(200).json({ success: true });
    return;
  }

  sendMethodNotAllowed(res, 'POST, DELETE');
}
