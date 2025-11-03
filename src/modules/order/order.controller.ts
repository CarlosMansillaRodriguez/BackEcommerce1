import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { Auth } from '../auth/decorator/auth.decorator';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { Usuario } from '../usuario/entities/usuario.entity';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // 🆕 Crear una nueva orden (cliente)
  @Post()
  @Auth()
  async create(
    @Body() createOrderDto: CreateOrderDto,
    @GetUser() user: Usuario,
  ) {
    console.log(`🆕 [CONTROLLER] Cliente #${user.id} creando orden...`);
    const { items } = createOrderDto;
    const totalAmount = items.reduce((acc, item) => acc + item.subtotal, 0);

    return this.orderService.create(user.id, items, '', totalAmount);
  }

  // 📋 Obtener todas las órdenes (para Admin)
  @Get()
  async findAllOrders() {
    console.log('📋 [CONTROLLER] Listando todas las órdenes...');
    return this.orderService.findAllOrders();
  }

  // 🧾 Historial de órdenes del cliente autenticado
  @Get('client-history')
  @Auth()
  async findClientOrderHistory(@GetUser() user: Usuario) {
    console.log(`🧾 [CONTROLLER] Historial de órdenes del cliente #${user.id}`);
    return this.orderService.findClientOrderHistory(user);
  }

  // 🗑️ Eliminar una orden (Admin)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    console.log(`🗑️ [CONTROLLER] Eliminando orden #${id}`);
    return this.orderService.remove(+id);
  }

  // 🚗 Asignar chofer (Admin)
  @Patch(':orderId/assign-driver/:driverId')
  async assignDriver(
    @Param('orderId') orderId: string,
    @Param('driverId') driverId: string,
  ) {
    console.log(
      `🚗 [CONTROLLER] Asignando chofer #${driverId} a la orden #${orderId}`,
    );
    return this.orderService.assignDriver(+orderId, +driverId);
  }

  // 📍 Actualizar ubicación del cliente (para rastreo)
  @Patch(':orderId/location')
  async updateLocation(
    @Param('orderId') orderId: string,
    @Body() data: UpdateLocationDto,
  ) {
    console.log(
      `📍 [CONTROLLER] Actualizando ubicación del pedido #${orderId}`,
    );
    return this.orderService.updateLocation(+orderId, data);
  }

  // 📦 Marcar como entregado (chofer)
  @Patch(':orderId/delivered')
  async markAsDelivered(@Param('orderId') orderId: string) {
    console.log(`📦 [CONTROLLER] Pedido #${orderId} marcado como entregado`);
    return this.orderService.markAsDelivered(+orderId);
  }
}
