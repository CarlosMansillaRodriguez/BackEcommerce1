import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { DriverService } from './driver.service';
import { UpdateLocationDto } from './dto/update-location.dto';

@WebSocketGateway({
  namespace: '/driver', // 🌐 Ruta limpia: ws://localhost:4000/driver
  cors: { origin: '*' },
})
export class DriverGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients = new Map<
    string,
    { socket: Socket; userId: number; role: string }
  >();

  constructor(private readonly driverService: DriverService) {}

  // 🟢 CLIENTE/CHOFER SE CONECTA
  handleConnection(client: Socket) {
    const userId = Array.isArray(client.handshake.query.userId)
      ? client.handshake.query.userId[0]
      : client.handshake.query.userId;

    const role = Array.isArray(client.handshake.query.role)
      ? client.handshake.query.role[0]
      : client.handshake.query.role;

    if (!userId || !role) {
      console.log(`⚠️ Cliente ${client.id} no envió credenciales, desconectando...`);
      client.disconnect();
      return;
    }

    this.connectedClients.set(client.id, {
      socket: client,
      userId: +userId,
      role: String(role),
    });

    const privateRoom = `${String(role).toLowerCase()}_${userId}`;
    client.join(privateRoom);

    console.log(`🟢 Usuario conectado → ${role} #${userId} (${client.id})`);
    console.log(`🏠 Sala privada creada: ${privateRoom}`);
    console.log(`👥 Total de clientes conectados: ${this.connectedClients.size}`);
  }

  // 🔴 CLIENTE/CHOFER SE DESCONECTA
  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    console.log(`🔴 Cliente desconectado: ${client.id}`);
    console.log(`👥 Clientes restantes: ${this.connectedClients.size}`);
  }

  // 🚪 CLIENTE/CHOFER SE UNE A UNA ORDEN
  @SubscribeMessage('joinOrderRoom')
  handleJoinRoom(@MessageBody() raw: any, @ConnectedSocket() client: Socket) {
    const data = raw?.data || raw;
    const orderId = data?.orderId;

    if (!orderId || isNaN(orderId)) {
      console.log(`⚠️ Cliente ${client.id} intentó unirse sin orderId válido →`, data);
      client.emit('system:error', { message: '❌ orderId inválido o ausente' });
      return;
    }

    const room = `order_${orderId}`;
    client.join(room);

    console.log(`🚪 Cliente ${client.id} se unió a la sala ${room}`);
    console.log('🏠 Salas del cliente:', Array.from(client.rooms));
    client.emit('system:joined', { message: `✅ Te uniste a la sala ${room}` });
  }

  // 🛰️ CHOFER ACTUALIZA SU UBICACIÓN
  @SubscribeMessage('driver:updateLocation')
  async handleDriverLocationUpdate(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.orderId || !data?.driverId) {
      console.log(`⚠️ Datos inválidos en driver:updateLocation →`, data);
      client.emit('system:error', {
        message: '❌ Falta orderId o driverId en driver:updateLocation',
      });
      return;
    }

    console.log('🛰️ Evento recibido: driver:updateLocation');
    console.log('📦 Datos recibidos:', data);

    // 🧭 Actualizar ubicación del chofer
    await this.driverService.updateLocation(data.driverId, {
      latitude: data.latitude,
      longitude: data.longitude,
    } as UpdateLocationDto);

    // 🚚 Cambiar estado de la orden a EN_CAMINO
    const order = await this.driverService.markOrderAsInTransit(data.orderId);

    const room = `order_${data.orderId}`;
    console.log(`📡 Enviando evento a la sala: ${room}`);

    // 🔔 Notificar ubicación actualizada
    this.server.to(room).emit('driver:locationUpdated', {
      ...data,
      status: order.status,
    });

    client.emit('system:ack', { message: '✅ Ubicación procesada correctamente' });
  }

  // 📦 CHOFER MARCA PEDIDO COMO ENTREGADO
  @SubscribeMessage('order:delivered')
  async handleOrderDelivered(@MessageBody() data: { orderId: number }) {
    if (!data?.orderId) {
      console.log(`⚠️ orderId faltante en order:delivered →`, data);
      return;
    }

    console.log('📦 Pedido entregado recibido:', data);

    await this.driverService.markOrderAsDelivered(data.orderId);
    const room = `order_${data.orderId}`;

    // 📢 Notificar entrega a todos los clientes en la sala
    this.server.to(room).emit('order:delivered', {
      orderId: data.orderId,
      status: 'ENTREGADO',
    });

    console.log(`✅ Pedido #${data.orderId} marcado como ENTREGADO`);

    // 🧹 Cerrar la sala (ambos salen)
    const sockets = await this.server.in(room).fetchSockets();
    for (const s of sockets) s.leave(room);
    console.log(`🧹 Sala ${room} cerrada correctamente`);
  }

  // 📢 NOTIFICAR ASIGNACIÓN DE CHOFER
  async notifyAssignedOrder(orderId: number, clientId: number, driverId: number) {
    console.log(`🚀 Notificando asignación → client_${clientId}, driver_${driverId}`);

    this.server.to(`client_${clientId}`).emit('order:assigned', {
      orderId,
      driverId,
      message: `🛒 Tu pedido #${orderId} fue asignado al chofer #${driverId}`,
    });

    this.server.to(`driver_${driverId}`).emit('order:assigned', {
      orderId,
      message: `🚗 Tienes una nueva orden asignada (#${orderId})`,
    });
  }

  // 🧩 DEBUG: VER MIEMBROS DE UNA SALA
  @SubscribeMessage('debug:listRoom')
  async handleListRoom(@MessageBody() raw: any, @ConnectedSocket() client: Socket) {
    const data = raw?.data || raw;
    const orderId = data?.orderId;

    if (!orderId) {
      client.emit('system:error', { message: '❌ orderId requerido para listar sala' });
      return;
    }

    const room = `order_${orderId}`;
    const sockets = await this.server.in(room).fetchSockets();
    const ids = sockets.map((s) => s.id);
    console.log(`🧩 Sockets en sala ${room}:`, ids);

    client.emit('system:roomMembers', {
      room,
      total: ids.length,
      clients: ids,
    });
  }
}
