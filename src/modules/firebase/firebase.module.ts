import { Module, Global } from '@nestjs/common';
import { FirebaseService } from './firebase.service';
import { FirebaseController } from './firebase.controller';

@Global() // ✅ Hace que esté disponible globalmente (sin tener que importar en todos los módulos)
@Module({
    controllers: [FirebaseController],

  providers: [FirebaseService],
  exports: [FirebaseService], // ✅ Exportamos para que otros módulos puedan usarlo
})
export class FirebaseModule {}
