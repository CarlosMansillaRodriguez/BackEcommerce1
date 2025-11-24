import { Injectable, StreamableFile } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import * as fs from 'fs';
import { join } from 'path';
import { Purchase } from '../entities/purchase.entity';
@Injectable()
export class PurchasePdfService {
  async generatePurchaseNote(compra: Purchase): Promise<StreamableFile> {
    const doc = new PDFDocument({ margin: 40 });
    const filePath = join(process.cwd(), `public/nota_compra_${compra.id}.pdf`);
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // === 🎨 COLORES Y ESTILOS ===
    const azul = '#1E3A8A';
    const gris = '#F1F5F9';
    const negro = '#111827';

    // === 🧾 ENCABEZADO PRINCIPAL ===
    doc.rect(0, 0, doc.page.width, 90).fill(azul);
    doc
      .fillColor('white')
      .fontSize(22)
      .text('SMARTSALES365 S.R.L.', 50, 35, { align: 'left' })
      .fontSize(10)
      .text('Av. América #123, Cochabamba - Bolivia', 50, 60)
      .text('Tel: +591 72233445  |  contacto@smartsales365.com', 50, 75);

    doc.moveDown(3);

    // === 🧍 DATOS DEL PROVEEDOR ===
    doc.fillColor(negro).fontSize(14).text('DATOS DEL PROVEEDOR', 50, 110);
    doc
      .fontSize(11)
      .text(`Proveedor: ${compra.proveedor.name}`)
      .text(`Contacto: ${compra.proveedor.telephone}`)
      .text(`Teléfono: ${compra.proveedor.telephone}`)
      .text(`Dirección: ${compra.proveedor.direccion}`)
      .moveDown(1);

    // === 🧾 DATOS DE LA COMPRA ===
    doc
      .fontSize(14)
      .fillColor(negro)
      .text('DETALLE DE LA COMPRA', 50)
      .fontSize(11)
      .moveDown(0.3)
      .text(`Número de Compra: ${String(compra.id).padStart(4, '0')}`)
      .text(`Fecha: ${new Date(compra.fecha).toLocaleString()}`)
      .text(`Observación: ${compra.observacion || '—'}`)
      .moveDown(1);

    // === 🧮 TABLA DE DETALLES ===
    const tableTop = doc.y + 10;
    const tableHeaders = [
      'Producto',
      'Cantidad',
      'P. Unitario (Bs)',
      'Subtotal (Bs)',
    ];
    const columnX = [50, 280, 370, 470];

    // Cabecera de tabla
    doc.rect(45, tableTop - 5, 500, 25).fill(gris);
    doc
      .fillColor(azul)
      .font('Helvetica-Bold')
      .fontSize(12)
      .text(tableHeaders[0], columnX[0], tableTop)
      .text(tableHeaders[1], columnX[1], tableTop)
      .text(tableHeaders[2], columnX[2], tableTop)
      .text(tableHeaders[3], columnX[3], tableTop);

    doc.moveDown(0.5).font('Helvetica').fillColor(negro);

    let y = tableTop + 25;
    compra.detalles.forEach((d, i) => {
      doc
        .fontSize(11)
        .text(d.producto.name, columnX[0], y)
        .text(d.cantidad.toString(), columnX[1], y)
        .text(d.precioUnitario.toFixed(2), columnX[2], y)
        .text(d.subtotal.toFixed(2), columnX[3], y);
      y += 20;
      if (i < compra.detalles.length - 1) {
        doc
          .moveTo(50, y - 5)
          .lineTo(550, y - 5)
          .strokeColor('#E5E7EB')
          .stroke();
      }
    });

    // === 💰 TOTAL ===
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor(azul)
      .text(`TOTAL: ${compra.total.toFixed(2)} Bs`, 50, y + 30, {
        align: 'right',
      });

    // === 🧾 PIE DE PÁGINA ===
    doc.moveTo(40, 740).lineTo(560, 740).strokeColor(azul).stroke();
    doc
      .fontSize(10)
      .fillColor('#6B7280')
      .text('Documento generado automáticamente por SmartSales365.', 0, 750, {
        align: 'center',
      });

    doc.end();
    await new Promise<void>((resolve) => {
      stream.on('finish', () => resolve());
    });

    const file = fs.createReadStream(filePath);
    return new StreamableFile(file);
  }
}
