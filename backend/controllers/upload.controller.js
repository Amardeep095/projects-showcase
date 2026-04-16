import cloudinary from '../config/cloudinary.js';
import { asyncHandler } from '../middleware/error.middleware.js';

const MAX_SIZE = 4 * 1024 * 1024; // 4MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });

  const { mimetype, size, buffer } = req.file;

  if (!ALLOWED.includes(mimetype))
    return res.status(400).json({ error: 'Only JPEG, PNG, WEBP, GIF allowed' });

  if (size > MAX_SIZE)
    return res.status(400).json({ error: 'File too large. Max 4MB.' });

  const base64 = buffer.toString('base64');
  const dataUri = `data:${mimetype};base64,${base64}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: 'folio-showcase',
    transformation: [
      { width: 1200, height: 800, crop: 'fill', quality: 'auto', fetch_format: 'auto' },
    ],
  });

  res.json({ url: result.secure_url, publicId: result.public_id });
});
