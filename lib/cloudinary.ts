import crypto from 'crypto';
import sharp from 'sharp';
import { getEffectiveEnvBatch } from '@/lib/envConfig';

/**
 * Checks whether Cloudinary credentials have been configured in .env
 */
export function isCloudinaryConfigured(): boolean {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  return !!(
    cloudName &&
    apiKey &&
    apiSecret &&
    !cloudName.includes('your-cloudinary') &&
    !apiKey.includes('your-cloudinary') &&
    !apiSecret.includes('your-cloudinary') &&
    cloudName.trim().length > 0 &&
    apiKey.trim().length > 0 &&
    apiSecret.trim().length > 0
  );
}

/**
 * Uploads an image or PDF buffer / base64 data URI to Cloudinary via REST API using Node's built-in crypto
 * Returns the secure HTTPS Cloudinary URL
 */
export async function uploadToCloudinary(
  fileInput: Buffer | string,
  folder = 'nilphamari_cadet_academy/avatars',
  publicIdPrefix?: string,
  options?: { isPdf?: boolean }
): Promise<string> {
  const cloudEnv = await getEffectiveEnvBatch([
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ]);
  const cloudName = cloudEnv.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = cloudEnv.CLOUDINARY_API_KEY?.trim();
  const apiSecret = cloudEnv.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary এনভায়রনমেন্ট ভেরিয়েবল (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) পাওয়া যায়নি');
  }

  const isPdf = Boolean(options?.isPdf);
  const timestamp = Math.floor(Date.now() / 1000).toString();

  // Parameters to sign in alphabetical order
  const paramsToSign: Record<string, string> = {
    folder,
    timestamp,
  };

  let cleanPublicId: string;
  const randSuffix = crypto.randomBytes(2).toString('hex');
  if (publicIdPrefix) {
    const baseId = `nca-${publicIdPrefix.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'img'}-${Date.now()}-${randSuffix}`;
    cleanPublicId = isPdf ? `${baseId}.pdf` : baseId;
  } else {
    cleanPublicId = isPdf ? `nca-pdf-${Date.now()}-${randSuffix}.pdf` : `nca-img-${Date.now()}-${randSuffix}`;
  }
  paramsToSign.public_id = cleanPublicId;

  // Generate SHA-1 signature according to Cloudinary specification:
  // Sort alphabetically: key1=value1&key2=value2<api_secret>
  const sortedKeys = Object.keys(paramsToSign).sort();
  const stringToSign = sortedKeys.map((k) => `${k}=${paramsToSign[k]}`).join('&') + apiSecret;
  const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

  // Silently optimize image buffer with sharp (auto-orient, resize max 1600px, WebP compression)
  const defaultMime = isPdf ? 'application/pdf' : 'image/jpeg';
  let fileData: string;
  if (!isPdf) {
    let rawBuf: Buffer | null = null;
    let isSvgOrGif = false;
    if (Buffer.isBuffer(fileInput)) {
      rawBuf = fileInput;
    } else if (typeof fileInput === 'string') {
      if (/^data:image\/(svg\+xml|gif)/i.test(fileInput)) {
        isSvgOrGif = true;
      } else {
        const b64 = fileInput.includes(',') ? fileInput.split(',')[1] : fileInput;
        rawBuf = Buffer.from(b64, 'base64');
      }
    }

    if (rawBuf && !isSvgOrGif) {
      const headStr = rawBuf.subarray(0, 128).toString('utf8').trimStart();
      if (headStr.startsWith('<svg') || headStr.startsWith('GIF8')) {
        isSvgOrGif = true;
      }
    }

    if (rawBuf && !isSvgOrGif) {
      try {
        const optimizedBuf = await sharp(rawBuf)
          .rotate()
          .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();
        fileData = `data:image/webp;base64,${optimizedBuf.toString('base64')}`;
      } catch {
        fileData = Buffer.isBuffer(fileInput)
          ? `data:${defaultMime};base64,${fileInput.toString('base64')}`
          : fileInput.startsWith('data:')
            ? fileInput
            : `data:${defaultMime};base64,${fileInput}`;
      }
    } else {
      fileData = Buffer.isBuffer(fileInput)
        ? `data:${defaultMime};base64,${fileInput.toString('base64')}`
        : fileInput.startsWith('data:')
          ? fileInput
          : `data:${defaultMime};base64,${fileInput}`;
    }
  } else {
    if (Buffer.isBuffer(fileInput)) {
      fileData = `data:${defaultMime};base64,${fileInput.toString('base64')}`;
    } else if (fileInput.startsWith('data:')) {
      fileData = fileInput;
    } else {
      fileData = `data:${defaultMime};base64,${fileInput}`;
    }
  }

  // Payload for Cloudinary REST API
  const payload: Record<string, any> = {
    file: fileData,
    api_key: apiKey,
    timestamp,
    folder,
    signature,
  };

  if (cleanPublicId) {
    payload.public_id = cleanPublicId;
  }

  // Use 'raw' endpoint for PDFs so Cloudinary never blocks public PDF delivery
  const resourceType = isPdf ? 'raw' : 'image';

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    const errorDetail = data?.error?.message || 'Cloudinary আপলোড ব্যর্থ হয়েছে';
    console.error('Cloudinary API error response:', data);
    throw new Error(`Cloudinary Error: ${errorDetail}`);
  }

  if (!data.secure_url) {
    throw new Error('Cloudinary secure URL পাওয়া যায়নি');
  }

  // Automatically optimize image URLs with f_auto,q_auto
  if (!isPdf && typeof data.secure_url === 'string' && data.secure_url.includes('/upload/')) {
    return data.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
  }

  return data.secure_url;
}

