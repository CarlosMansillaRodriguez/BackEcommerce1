
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
dotenv.config();

@Injectable()
export class ReporteService {
  private readonly gemini: GoogleGenerativeAI;

  constructor(private readonly dataSource: DataSource) {
    this.gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  async generarConsulta(prompt: string) {
    if (!prompt) {
      throw new BadRequestException("Debes enviar un campo 'prompt'.");
    }

    // Esquema de la base para contexto del modelo
    const schemaDescription = `
Tablas disponibles y sus columnas principales:

1. product
- id (PK)
- name (varchar)
- description (text)
- price (decimal)
- stock (integer)
- stock_minimo (integer)
- urlImage (varchar)
- categoryId (FK → category.id)
2. categoria (id, nombre)
3 venta (id, fecha_creacion, total, estado)
    `;

    const queryPrompt = `
      Eres un generador de consultas SQL seguras para PostgreSQL.
      Esquema:
      ${schemaDescription}

      Escribe una consulta SQL de solo lectura (SELECT) que responda:
      "${prompt}"

      Reglas:
      - NO uses DELETE, DROP, UPDATE ni INSERT.
      - Devuelve solo la consulta SQL, sin explicaciones ni comentarios.
    `;

    // 👉 Intenta con modelos válidos (por compatibilidad)
    const models = ['gemini-2.5-pro'];
    let sqlQuery = '';

    for (const modelName of models) {
      try {
        const model = this.gemini.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(queryPrompt);
        sqlQuery = result.response.text();
        break;
      } catch (error) {
        console.warn(`⚠️ Error con modelo ${modelName}:`, error.message);
      }
    }

    if (!sqlQuery) {
      throw new InternalServerErrorException('Ningún modelo de Gemini respondió correctamente.');
    }

    // Limpieza y validación básica
    const queryClean = sqlQuery.replace(/```sql|```/g, '').trim();
    const regex = /\b(drop|delete|update|insert)\b/i;
    if (regex.test(queryClean)) {
      throw new BadRequestException('Consulta potencialmente peligrosa bloqueada.');
    }
    console.log(queryClean)
    try {
      const result = await this.dataSource.query(queryClean);
      return { query: queryClean, resultados: result };
    } catch (error) {
      throw new InternalServerErrorException(`Error ejecutando SQL: ${error.message}`);
    }
  }
}