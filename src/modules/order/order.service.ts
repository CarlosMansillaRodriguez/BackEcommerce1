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
import { DriverGateway } from '../driver/driver.gateway';
import { FirebaseService } from 'src/modules/firebase/firebase.service'; // ✅ agregado

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    private readonly dataSource: DataSource,

    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,

    private readonly driverGateway: DriverGateway,

    private readonly firebaseService: FirebaseService, // ✅ inyectamos FCM
  ) {}

  // 🆕 Crear nueva orden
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

      // 🔔 Notificar al cliente (pedido confirmado)
      const user = await queryRunner.manager.findOne(Usuario, {
        where: { id: userId },
        select: ['id', 'nombre', 'fcmToken'],
      });

      if (user?.fcmToken) {
        await this.firebaseService.sendToDevice(
          user.fcmToken,
          '¡Pedido confirmado! 🎉',
          `Tu pedido #${order.id} ha sido recibido y está en proceso.`,
          { orderId: order.id.toString(), type: 'order_created' },
        );
        console.log(`📩 Notificación enviada al cliente ${user.nombre}`);
      }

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

  // 🚗 Asignar chofer
  async assignDriver(orderId: number, driverId: number) {
    console.log(`🚗 [ORDER] Asignando chofer #${driverId} a orden #${orderId}...`);

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['usuario', 'driver'],
    });
    if (!order) throw new NotFoundException('❌ Orden no encontrada');

    const driver = await this.driverRepository.findOne({
      where: { id: driverId },
      relations: ['user'], // para obtener fcmToken del chofer
    });
    if (!driver) throw new NotFoundException('❌ Chofer no encontrado');

    order.driver = driver;
    order.status = OrderStatus.ASIGNADO;
    await this.orderRepository.save(order);

    // 📡 Notificar vía WebSocket
    const clientId = order.usuario.id;
    await this.driverGateway.notifyAssignedOrder(orderId, clientId, driverId);

    // 🔔 Enviar notificaciones push
    if (order.usuario?.fcmToken) {
      await this.firebaseService.sendToDevice(
        order.usuario.fcmToken,
        '🚚 Pedido en camino',
        `Tu pedido #${order.id} fue asignado al chofer.`,
        { orderId: order.id.toString(), type: 'order_assigned' },
      );
    }
    if (driver.user?.fcmToken) {
      await this.firebaseService.sendToDevice(
        driver.user.fcmToken,
        '🆕 Nuevo pedido asignado',
        `Se te asignó la orden #${order.id}.`,
        { orderId: order.id.toString(), type: 'driver_assigned' },
      );
    }

    console.log(`✅ Chofer #${driverId} asignado a orden #${orderId}`);
    return {
      message: `Chofer asignado exitosamente a la orden #${orderId}`,
      order,
    };
  }

  // 📦 Marcar como entregado
  async markAsDelivered(orderId: number) {
    console.log(`📦 Marcando orden #${orderId} como ENTREGADO...`);
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['usuario'],
    });
    if (!order) throw new NotFoundException('❌ Orden no encontrada');

    order.status = OrderStatus.ENTREGADO;
    await this.orderRepository.save(order);

    // 🔔 Notificar al cliente
    if (order.usuario?.fcmToken) {
      await this.firebaseService.sendToDevice(
        order.usuario.fcmToken,
        '✅ Pedido entregado',
        `Tu pedido #${order.id} ha sido entregado con éxito.`,
        { orderId: order.id.toString(), type: 'order_delivered' },
      );
    }

    console.log(`✅ Orden #${orderId} entregada con éxito`);
    return order;
  }

  // 🧾 Historial de órdenes de un cliente
  async findClientOrderHistory(user: Usuario) {
    const orders = await this.orderRepository.find({
      where: { usuario: { id: user.id } },
      relations: ['orderProducts', 'orderProducts.product', 'driver'],
    });
    return orders;
  }

  // 📋 Listar todas las órdenes (admin)
  async findAllOrders() {
    const orders = await this.orderRepository.find({
      relations: ['usuario', 'driver', 'orderProducts', 'orderProducts.product'],
    });
    return orders;
  }

  // 📍 Actualizar ubicación del pedido
  async updateLocation(orderId: number, data: UpdateLocationDto) {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('❌ Orden no encontrada');

    if (data.address) order.address = data.address;
    if (data.latitude) order.latitude = data.latitude;
    if (data.longitude) order.longitude = data.longitude;

    await this.orderRepository.save(order);
    console.log(`✅ Nueva ubicación: (${order.latitude}, ${order.longitude})`);

    return { message: 'Ubicación actualizada', order };
  }

  // 🗑️ Eliminar orden
  async remove(id: number) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Orden no encontrada');
    await this.orderRepository.remove(order);
  }
}
