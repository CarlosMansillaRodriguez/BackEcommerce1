import { Controller, Get, Post, Param, Delete, StreamableFile, Res } from '@nestjs/common';
import { BackupService } from './backup.service';
import { createReadStream } from 'fs';
import type { Response } from 'express'; 


@Controller('backup')
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Post()
  generate() {
    return this.backupService.createBackup();
    
  }

  @Get()
  findAll() {
    return this.backupService.findAll();
  }

  @Get(':id')
  async download(@Param('id') id: number,@Res({ passthrough: true }) res: Response) {
    const backup = await this.backupService.findOne(id);
    return this.downloadFile(backup.filePath,backup.name,res);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.backupService.remove(id);
  }

  private downloadFile(filePath: string,fileName:string,res:Response):StreamableFile {
    const file = createReadStream(filePath)
    res.set({
      'Content-Type': 'application/sql',
      'Content-Disposition': `attachment; filename="${fileName}"`,
    });
    return new StreamableFile(file)
  }
}
