import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from './entities/order.entity';
import { OrderProduct } from './entities/orderProduct.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Product } from '../product/entities/product.entity';
import { OrderStatus } from 'src/common/enums/order-status.enums';
import { Driver } from '../driver/entities/driver.entity';
import { UpdateLocationDto } from './dto/update-location.dto';
import { DriverGateway } from '../driver/driver.gateway'; // ✅ para emitir WS

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    private readonly dataSource: DataSource,

    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,

    private readonly driverGateway: DriverGateway, // ✅ conexión WS
  ) {}

  // 🆕 Crear nueva orden (cuando cliente compra)
  async create(
    userId: number,
    items: any[],
    stripeSessionId: string,
    totalAmount: number,
  ) {
    console.log('🆕 [ORDER] Creando nueva orden...');
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = queryRunner.manager.create(Order, {
        status: OrderStatus.PAGADO,
        total: totalAmount,
        usuario: { id: userId },
      });

      await queryRunner.manager.save(order);
      console.log(`✅ Orden #${order.id} creada con estado PAGADO`);

      // 🧾 Guardar productos
      const orderProducts = items.map((item) =>
        queryRunner.manager.create(OrderProduct, {
          ...item,
          product: { id: item.productId },
          order,
        }),
      );
      await queryRunner.manager.save(orderProducts);

      // 📉 Actualizar stock
      for (const item of items) {
        const product = await queryRunner.manager.findOne(Product, {
          where: { id: item.productId },
        });
        if (product) {
          product.stock -= item.quantity;
          await queryRunner.manager.save(product);
        }
      }

      await queryRunner.commitTransaction();
      console.log(`🎉 Orden #${order.id} creada exitosamente.`);
      return await this.orderRepository.findOne({
        where: { id: order.id },
        relations: ['usuario', 'orderProducts', 'orderProducts.product'],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.log('❌ Error al crear la orden:', error.message);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 📋 Listar todas las órdenes (admin)
  async findAllOrders() {
    const orders = await this.orderRepository.find({
      relations: ['usuario', 'driver', 'orderProducts', 'orderProducts.product'],
    });
    console.log(`📋 Total de órdenes: ${orders.length}`);
    return orders;
  }

  // 🧾 Historial de órdenes de un cliente
  async findClientOrderHistory(user: Usuario) {
    const orders = await this.orderRepository.find({
      where: { usuario: { id: user.id } },
      relations: ['orderProducts', 'orderProducts.product', 'driver'],
    });
    console.log(`🧾 Historial de usuario #${user.id}: ${orders.length} órdenes`);
    return orders;
  }

  // 🚗 Asignar chofer (HTTP → WS)
  async assignDriver(orderId: number, driverId: number) {
    console.log(`🚗 [ORDER] Asignando chofer #${driverId} a orden #${orderId}...`);

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['usuario', 'driver'],
    });
    if (!order) throw new NotFoundException('❌ Orden no encontrada');

    const driver = await this.driverRepository.findOne({ where: { id: driverId } });
    if (!driver) throw new NotFoundException('❌ Chofer no encontrado');

    order.driver = driver;
    order.status = OrderStatus.ASIGNADO;
    await this.orderRepository.save(order);

    // 🧠 Extraer IDs
    const clientId = order.usuario.id;

    // 🔔 Notificar SOLO a cliente y chofer correctos
    console.log('📡 Notificando asignación vía WebSocket...');
    await this.driverGateway.notifyAssignedOrder(orderId, clientId, driverId);

    console.log(`✅ Chofer #${driverId} asignado a orden #${orderId}`);
    return {
      message: `Chofer asignado exitosamente a la orden #${orderId}`,
      order,
    };
  }

  // 📍 Actualizar ubicación de entrega (cliente)
  async updateLocation(orderId: number, data: UpdateLocationDto) {
    console.log(`📍 Actualizando ubicación para orden #${orderId}...`);
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('❌ Orden no encontrada');

    if (data.address) order.address = data.address;
    if (data.latitude) order.latitude = data.latitude;
    if (data.longitude) order.longitude = data.longitude;

    await this.orderRepository.save(order);
    console.log(`✅ Nueva ubicación: (${order.latitude}, ${order.longitude})`);

    return { message: 'Ubicación actualizada', order };
  }

  // 📦 Marcar como entregado
  async markAsDelivered(orderId: number) {
    console.log(`📦 Marcando orden #${orderId} como ENTREGADO...`);
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('❌ Orden no encontrada');

    order.status = OrderStatus.ENTREGADO;
    await this.orderRepository.save(order);

    console.log(`✅ Orden #${orderId} entregada con éxito`);
    return order;
  }

  // 🗑️ Eliminar orden
  async remove(id: number) {
    console.log(`🗑️ Eliminando orden #${id}`);
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Orden no encontrada');
    await this.orderRepository.remove(order);
    console.log('✅ Orden eliminada correctamente');
  }
}
