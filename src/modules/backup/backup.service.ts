import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Backup } from './entities/backup.entity';
import { BackupHelper } from './helper/backup.helper';
import { BackupType } from 'src/common/enums/backup-type.enum';

import path from 'path';
import { promisify } from 'util';
import { exec as execCallback } from 'child_process';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class BackupService {
  private readonly backupDir = path.resolve(__dirname, '../../../backups');
  constructor(
    @InjectRepository(Backup)
    private readonly backupRepository:Repository<Backup>  
  ){}
  
  
  async createBackup(backupType:  BackupType=BackupType.MANUAL) {
    const {filePath,name,size}=await this.generateBackup();  
    const backup = this.backupRepository.create({filePath,name,size,backupType});
    return await this.backupRepository.save(backup);  
  }

  @Cron(CronExpression.EVERY_DAY_AT_1AM,{
    timeZone:'America/La_Paz'
  })
  async cronBackup(){
    await this.createBackup(BackupType.AUTOMATICO);
  }



  async findAll() {
    const  backup=await this.backupRepository.find();
    const backupFromated=backup.map(({createdAt,...rest})=>{
      const date = new Date(createdAt);
      return{
        ...rest,
        date: date.toISOString().split('T')[0], // YYYY-MM-DD
        hour: date.toTimeString().split(' ')[0], // HH:MM:SS
      }
    });
    return backupFromated;
    
  }

  async findOne(id: number) {
    const backup = await this.backupRepository.findOneBy({id});
    if(!backup) throw new NotFoundException(`Backup with id  ${id} not found`);
    return backup;
  }

  async remove(id: number) {
    const backup=await this.findOne(id);
    if(BackupHelper.existFile(backup.filePath))
      BackupHelper.deleteFile(backup.filePath);
    await  this.backupRepository.delete(id);
    return {message:'Backup deleted successfully'};
  }


  async generateBackup(){
    BackupHelper.existDirectory(this.backupDir);
    const name = BackupHelper.generateBackupName();
    const filePath = path.join(this.backupDir, name);
    const {DB_USERNAME,DB_PASSWORD,DB_DATABASE,DB_HOST,DB_PORT,} = process.env;
    const envVars = { PGPASSWORD: DB_PASSWORD }; 
    const command = `pg_dump -U ${DB_USERNAME} -h ${DB_HOST} -p ${DB_PORT} -F p -f "${filePath}" ${DB_DATABASE}`;
    const exec = promisify(execCallback);
    try{
      const { stderr } = await exec(command, { env: { ...envVars } });
       if (stderr) console.warn(stderr);
      const size = BackupHelper.sizeFile(filePath);
      return {filePath,name,size};
    }catch(error){
      throw new Error(`Error generating backup: ${error.message}`);
    }
  }




}
