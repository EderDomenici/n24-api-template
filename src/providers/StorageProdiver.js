import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import mime from 'mime-types';
import AppError from '../errors/AppError.js';

const uploadFolder = path.resolve(process.cwd(), 'tmp', 'uploads');

class StorageProvider {
  constructor() {
    this.client = new S3Client({
      endpoint: process.env.R2_ENDPOINT,
      region: 'auto',
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    });
  }

  /**
   * Salva um arquivo no provedor de armazenamento a partir de um buffer em memória.
   * @param {Buffer} buffer O conteúdo do arquivo em buffer.
   * @param {string} fileName O nome (chave) com o qual o arquivo será salvo no bucket.
   * @param {string} contentType O tipo MIME do arquivo (ex: 'image/webp').
   * @returns {Promise<string>} A URL pública do arquivo salvo.
   */
  async save(buffer, fileName, contentType) {
    if (!contentType) {
      throw new AppError(
        'O tipo de conteúdo (ContentType) do arquivo deve ser especificado.',
        500
      );
    }

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileName,
      Body: buffer,
      ContentType: contentType,
    });

    await this.client.send(command);

    const publicUrl = `${process.env.R2_PUBLIC_URL}/${fileName}`;

    return publicUrl;
  }

  /**
   * Deleta um arquivo do provedor de armazenamento.
   * @param {string} fileName O nome (chave) do arquivo a ser deletado.
   * @returns {Promise<void>}
   */
  async deleteFile(fileName) {
    const command = new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileName,
    });

    await this.client.send(command);
  }
}

export default new StorageProvider();
