import { Controller, Get, Post, Body, Param, Delete, Res } from '@nestjs/common';
import type{ Response } from 'express';
import { PurchaseService } from './purchase.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { PurchasePdfService } from './pdf/purchase-pdf.service';

@Controller('purchases')
export class PurchaseController {
  // ✅ Inyectamos ambos servicios
  constructor(
    private readonly purchaseService: PurchaseService,
    private readonly pdfService: PurchasePdfService,
  ) {}

  @Post()
  create(@Body() dto: CreatePurchaseDto) {
    return this.purchaseService.create(dto);
  }

  @Get()
  findAll() {
    return this.purchaseService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.purchaseService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.purchaseService.remove(+id);
  }

  // ✅ Endpoint para generar PDF
  @Get(':id/pdf')
  async generatePurchasePdf(@Param('id') id: number, @Res() res: Response) {
    const purchase = await this.purchaseService.findOne(+id);
    const pdf = await this.pdfService.generatePurchaseNote(purchase);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="purchase_${id}.pdf"`,
    });

    pdf.getStream().pipe(res);
  }
}
