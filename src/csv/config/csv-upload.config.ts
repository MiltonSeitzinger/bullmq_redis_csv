import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';

export const csvUploadConfig = {
  storage: diskStorage({
    destination: './uploads',
    filename: (_req, file, cb) => {
      cb(null, Date.now() + '-' + file.originalname);
    },
  }),
  limits: {
    fileSize: 150 * 1024 * 1024, 
    files: 1, 
    fieldSize: 1024 * 1024, 
    fieldNameSize: 100, 
    fields: 10, 
  },
  fileFilter: (_req: Express.Request, file: Express.Multer.File, cb: (error: Error | null, acceptFile: boolean) => void) => {
    if (!file.originalname.match(/\.(csv)$/)) {
      cb(new BadRequestException('Solo archivos CSV permitidos'), false);
      return;
    }
    cb(null, true);
  },
};
