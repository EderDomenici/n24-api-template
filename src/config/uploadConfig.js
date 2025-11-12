import multer from 'multer';
import crypto from 'crypto';
import path from 'path';

const uploadFolder = path.resolve(process.cwd(), 'tmp', 'uploads');

const storage = multer.diskStorage({
  destination: uploadFolder,
  filename: (req, file, cb) => {
    crypto.randomBytes(16, (err, hash) => {
      if (err) {
        return cb(err);
      }
      const fileName = `${hash.toString('hex')}-${file.originalname}`;
      cb(null, fileName);
    });
  },
});

export default multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
});
