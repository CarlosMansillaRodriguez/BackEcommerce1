import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsuarioModule } from './usuario/usuario.module';
import { BitacoraModule } from './bitacora/bitacora.module';
import { RoleModule } from './role/role.module';
import { MailModule } from './mail/mail.module';
import { CategoryModule } from './category/category.module';
import { ProviderModule } from './provider/provider.module';
import { ProductModule } from './product/product.module';
import { OrderModule } from './order/order.module';
import { BackupModule } from './backup/backup.module';
import { PaymentModule } from './payment/payment.module';
import { FavoritoModule } from './favorito/favorito.module';
import { RecomendacionesModule } from './recomendaciones/recomendaciones.module';
import { PruebaModule } from './prueba/prueba.module';
import { DriverModule } from './driver/driver.module';
import { ReporteModule } from './reporte/reporte.module';

import { PurchaseModule } from './purchase/purchase.module';
import { FirebaseModule } from './firebase/firebase.module';
import { DescuentoModule } from './descuento/descuento.module';

@Module({
  imports: [AuthModule, UsuarioModule, RecomendacionesModule,   FavoritoModule, BitacoraModule, RoleModule, MailModule, CategoryModule, ProviderModule, ProductModule, OrderModule, BackupModule, PaymentModule, PruebaModule, DriverModule, ReporteModule, PurchaseModule,FirebaseModule, DescuentoModule]



})
export class ModulesModule {}
