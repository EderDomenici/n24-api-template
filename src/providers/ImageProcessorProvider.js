import sharp from 'sharp';
import AppError from '../errors/AppError.js';

/**
 * Fornece serviços de processamento de imagem usando a biblioteca sharp.
 * Esta classe encapsula a lógica para redimensionar e otimizar imagens
 * em múltiplos formatos para uso na web.
 */
export default class ImageProcessorProvider {
  constructor() {
    this.config = {
      sizes: [
        { width: 200, height: 200, suffix: '200x200' },
        { width: 600, height: 600, suffix: '600x600' },
        { width: 800, height: 800, suffix: '800x800' },
      ],
      webOptions: {
        quality: 80,
      },
    };
  }

  /**
   * Processa um buffer de imagem de entrada para gerar múltiplos tamanhos e uma versão original em formato WebP.
   * @param {Buffer} inputBuffer O buffer bruto da imagem a ser processada.
   * @returns {Promise<Object.<string, Buffer>>} Um objeto onde as chaves são sufixos de tamanho (ex: '200x200', 'original')
   * e os valores são os buffers de imagem correspondentes.
   */
  async process(inputBuffer) {
    try {
      const image = sharp(inputBuffer);

      const resizePromises = this.config.sizes.map(async (size) => {
        const buffer = await image
          .clone()
          .resize({ width: size.width, height: size.height, fit: 'cover' })
          .webp(this.config.webOptions)
          .toBuffer();
        return { suffix: size.suffix, buffer };
      });

      const originalPromise = image
        .clone()
        .webp(this.config.webOptions)
        .toBuffer()
        .then((buffer) => ({ suffix: 'original', buffer }));

      const allPromises = [...resizePromises, originalPromise];
      const results = await Promise.all(allPromises);

      const output = results.reduce((acc, result) => {
        acc[result.suffix] = result.buffer;
        return acc;
      }, {});

      return output;
    } catch (error) {
      console.error('ImageProcessorProvider Error:', error);
      throw new AppError('Falha ao processar a imagem.', 500);
    }
  }
}
