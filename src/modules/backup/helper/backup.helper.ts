import * as fs from 'fs';
export class BackupHelper {

  static existFile(filePath:string):boolean{
    return fs.existsSync(filePath);  
  }

  static deleteFile(filePath:string):void{
    try{
      fs.unlinkSync(filePath);
    }catch(error){
      throw new Error(`Error deleting file: ${error.message}`);
    }

  }
  static existDirectory(dir:string):void {
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
    }

  static generateBackupName(): string {
    const timestamp = new Date()
      .toLocaleString('sv', { timeZone: 'America/La_Paz', hour12: false })
      .replace(/[-:/, ]/g, '');
    return `backup-${timestamp}.sql`;
  }
  static sizeFile(outputPath:string):string {
    const stats = fs.statSync(outputPath);
		const fileSizeInBytes = stats.size;
		const fileSizeFormatted = (fileSizeInBytes / 1024).toFixed(2) + ' KB';
    return fileSizeFormatted;
  }




}    