import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Provider } from './entities/provider.entity';
import { CreateProviderDto } from './dto/create-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';

@Injectable()
export class ProviderService {
  constructor(
    @InjectRepository(Provider)
    private readonly providerRepository:Repository<Provider>
  ){}
  async create(createProviderDto: CreateProviderDto) {
    try {
      const provider = this.providerRepository.create(createProviderDto)
      await this.providerRepository.save(provider);
      return provider;
    } catch (error) {
      this.handleDBError(error)
    }
  
  }

  async findAll() {
    return await this.providerRepository.find();
  }

  async findOne(id: number) {
    const provider = await this.providerRepository.findOneBy({id}) ;

    if(!provider)
      throw new BadRequestException('Provider not found')
    return provider;
  }

  async update(id: number, updateProviderDto: UpdateProviderDto) {
    await this.findOne(id) ;
    const provider= await this.providerRepository.preload({id,...updateProviderDto}) ;
    await this.providerRepository.save(provider);
    return provider ;
  }

  async remove(id: number) {
    const provider = await this.findOne(id)
    await this.providerRepository.softDelete(id)
  }

  private handleDBError(error:any){
    if(error.code==='23505'){
      throw new BadRequestException(error.detail)
    }
    throw new InternalServerErrorException('Please Check server logs')
  }
}
