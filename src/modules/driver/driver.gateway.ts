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

  // 🟢 Se ejecuta cuando un cliente se conecta
  handleConnection(client: Socket) {
    // 🧩 Asegurar que userId y role sean strings (no arrays)
    const userId = Array.isArray(client.handshake.query.userId)
      ? client.handshake.query.userId[0]
      : client.handshake.query.userId;

    const role = Array.isArray(client.handshake.query.role)
      ? client.handshake.query.role[0]
      : client.handshake.query.role;

    if (!userId || !role) {
      console.log(
        `⚠️ Cliente ${client.id} no envió credenciales, desconectando...`,
      );
      client.disconnect();
      return;
    }

    this.connectedClients.set(client.id, {
      socket: client,
      userId: +userId,
      role: String(role),
    });

    // 🏠 Crear sala privada (client_X o driver_X)
    const privateRoom = `${String(role).toLowerCase()}_${userId}`;
    client.join(privateRoom);

    console.log(`🟢 Usuario conectado → ${role} #${userId} (${client.id})`);
    console.log(`🏠 Sala privada creada: ${privateRoom}`);
    console.log(
      `👥 Total de clientes conectados: ${this.connectedClients.size}`,
    );
  }

  // 🔴 Se ejecuta cuando un cliente se desconecta
  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    console.log(`🔴 Cliente desconectado: ${client.id}`);
    console.log(`👥 Clientes restantes: ${this.connectedClients.size}`);
  }

  // 🚪 Cliente o chofer se une a la sala de su orden
  @SubscribeMessage('joinOrderRoom')
  handleJoinRoom(@MessageBody() raw: any, @ConnectedSocket() client: Socket) {
    const data = raw?.data || raw;
    const orderId = data?.orderId;

    const room = `order_${orderId}`;
    client.join(room);

    console.log(`🚪 Cliente ${client.id} se unió a la sala ${room}`);
    console.log('🏠 Salas del cliente:', Array.from(client.rooms));
    client.emit('system:joined', { message: `Te uniste a la sala ${room}` });
  }
  @SubscribeMessage('driver:updateLocation')
  async handleDriverLocationUpdate(
    @MessageBody()
    data: {
      driverId: number;
      orderId: number;
      latitude: number;
      longitude: number;
    },
    @ConnectedSocket() client: Socket,
  ) {
    console.log('🛰️ Evento recibido: driver:updateLocation');
    console.log('📦 Datos recibidos:', data);

    // 🧭 Actualizar ubicación del chofer
    await this.driverService.updateLocation(data.driverId, {
      latitude: data.latitude,
      longitude: data.longitude,
    });

    // ⚙️ Cambiar estado de la orden a EN_CAMINO si aún no lo está
    const order = await this.driverService.markOrderAsInTransit(data.orderId);

    const room = `order_${data.orderId}`;
    console.log(`📡 Enviando evento a la sala: ${room}`);

    // 🔔 Notificar nueva ubicación
    this.server.to(room).emit('driver:locationUpdated', {
      ...data,
      status: order.status,
    });

    client.emit('system:ack', {
      message: 'Ubicación procesada correctamente.',
    });
  }

  // 📦 Pedido entregado
  @SubscribeMessage('order:delivered')
  async handleOrderDelivered(@MessageBody() data: { orderId: number }) {
    console.log('📦 Pedido entregado recibido:', data);

    await this.driverService.markOrderAsDelivered(data.orderId);
    const room = `order_${data.orderId}`;

    // 📢 Notificar a todos los clientes en la sala
    this.server.to(room).emit('order:delivered', {
      orderId: data.orderId,
      status: 'ENTREGADO',
    });
    console.log(`✅ Pedido #${data.orderId} marcado como ENTREGADO`);

    // 🧹 Cerrar la sala al completar
    const sockets = await this.server.in(room).fetchSockets();
    for (const s of sockets) s.leave(room);
    console.log(`🧹 Sala ${room} cerrada correctamente`);
  }

  // 📢 Notificar asignación de chofer (solo cliente y chofer)
  async notifyAssignedOrder(
    orderId: number,
    clientId: number,
    driverId: number,
  ) {
    console.log(
      `🚀 Notificando asignación → client_${clientId}, driver_${driverId}`,
    );

    // 🔔 Notificar al cliente
    this.server.to(`client_${clientId}`).emit('order:assigned', {
      orderId,
      driverId,
      message: `Tu pedido #${orderId} fue asignado al chofer #${driverId}`,
    });

    // 🔔 Notificar al chofer
    this.server.to(`driver_${driverId}`).emit('order:assigned', {
      orderId,
      message: `Tienes una nueva orden asignada (#${orderId})`,
    });
  }

  // 🧩 Debug: ver quiénes están en una sala
  @SubscribeMessage('debug:listRoom')
  async handleListRoom(
    @MessageBody() raw: any,
    @ConnectedSocket() client: Socket,
  ) {
    const data = raw?.data || raw;
    const room = `order_${data.orderId}`;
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
