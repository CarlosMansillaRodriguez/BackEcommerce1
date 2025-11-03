import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Driver } from './entities/driver.entity';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { Usuario } from 'src/modules/usuario/entities/usuario.entity';
import { UpdateLocationDto } from './dto/update-location.dto';
import { OrderStatus } from 'src/common/enums/order-status.enums';
import { Order } from '../order/entities/order.entity';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepo: Repository<Driver>,

    @InjectRepository(Usuario)
    private readonly userRepo: Repository<Usuario>,

    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  // 🆕 Crear un nuevo chofer
  async create(dto: CreateDriverDto) {
    console.log('🆕 [SERVICE] Creando nuevo chofer...');
    const user = await this.userRepo.findOne({
      where: { id: dto.userId },
      relations: ['role'],
    });

    if (!user) throw new NotFoundException('❌ Usuario no encontrado');

    if (user.role?.nombre !== 'CHOFER') {
      throw new BadRequestException('🚫 El usuario no tiene el rol de CHOFER');
    }

    const driver = this.driverRepo.create({
      license: dto.license,
      phone: dto.phone,
      vehicle: dto.vehicle,
      active: dto.active,
      user,
    });

    const saved = await this.driverRepo.save(driver);
    console.log(`✅ Chofer creado correctamente: ID ${saved.id}`);
    return saved;
  }

  // 📋 Obtener todos los choferes
  async findAll() {
    console.log('📋 [SERVICE] Listando todos los choferes...');
    const drivers = await this.driverRepo.find({
      relations: ['user', 'user.role', 'orders'],
    });
    console.log(`✅ Total de choferes encontrados: ${drivers.length}`);
    return drivers;
  }

  // 🔍 Buscar chofer por ID
  async findOne(id: number) {
    console.log(`🔍 [SERVICE] Buscando chofer ID: ${id}`);
    const driver = await this.driverRepo.findOne({
      where: { id },
      relations: ['user', 'user.role', 'orders'],
    });
    if (!driver) {
      console.log(`❌ Chofer con ID ${id} no encontrado`);
      throw new NotFoundException('Chofer no encontrado');
    }
    console.log(`✅ Chofer encontrado: ${driver.user?.nombre ?? driver.id}`);
    return driver;
  }

  // ✏️ Actualizar chofer
  async update(id: number, dto: UpdateDriverDto) {
    console.log(`✏️ [SERVICE] Actualizando chofer ID: ${id}`);
    const driver = await this.findOne(id);
    Object.assign(driver, dto);
    const updated = await this.driverRepo.save(driver);
    console.log(`✅ Chofer ID ${id} actualizado correctamente`);
    return updated;
  }

  // 🗑️ Eliminar chofer
  async remove(id: number) {
    console.log(`🗑️ [SERVICE] Eliminando chofer ID: ${id}`);
    const driver = await this.findOne(id);
    const removed = await this.driverRepo.remove(driver);
    console.log(`✅ Chofer ID ${id} eliminado`);
    return removed;
  }

  // 🛰️ Actualizar ubicación del chofer
  async updateLocation(driverId: number, dto: UpdateLocationDto) {
    console.log(
      `🛰️ [SERVICE] Actualizando ubicación del chofer ID: ${driverId}`,
    );
    const driver = await this.driverRepo.findOne({ where: { id: driverId } });
    if (!driver) {
      console.log(`❌ Chofer ID ${driverId} no encontrado`);
      throw new NotFoundException('Driver not found');
    }

    driver.latitude = dto.latitude;
    driver.longitude = dto.longitude;

    await this.driverRepo.save(driver);

    console.log(
      `📍 Ubicación actualizada: (${dto.latitude}, ${dto.longitude})`,
    );
    return {
      message: 'Driver location updated successfully',
      driver: {
        id: driver.id,
        latitude: driver.latitude,
        longitude: driver.longitude,
      },
    };
  }

  // 📦 Marcar orden como entregada
  async markOrderAsDelivered(orderId: number) {
    console.log(`📦 [SERVICE] Marcando orden #${orderId} como ENTREGADO...`);
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });
    if (!order) {
      console.log(`❌ Orden #${orderId} no encontrada`);
      throw new NotFoundException(`Order #${orderId} not found`);
    }

    order.status = OrderStatus.ENTREGADO;
    await this.orderRepository.save(order);

    console.log(`✅ Orden #${orderId} actualizada a estado ENTREGADO`);
    return order;
  }

  // 🧾 Obtener una orden por ID
  async getOrderById(orderId: number) {
    return this.orderRepository.findOne({ where: { id: orderId } });
  }
///COMENTARIO

  // 💾 Guardar cambios en una orden
  async saveOrder(order: Order) {
    return this.orderRepository.save(order);
  }

  async markOrderAsInTransit(orderId: number) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });
    if (!order) throw new NotFoundException(`Orden #${orderId} no encontrada`);

    // Solo cambia si aún no está entregada
    if (
      order.status !== OrderStatus.EN_CAMINO &&
      order.status !== OrderStatus.ENTREGADO
    ) {
      order.status = OrderStatus.EN_CAMINO;
      await this.orderRepository.save(order);
      console.log(`🚚 Orden #${orderId} actualizada a EN_CAMINO`);
    }
    return order;
  }
}
