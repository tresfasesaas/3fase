import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

export async function uploadRoutes(app: FastifyInstance) {
  app.post(
    '/api/v1/processos/upload',
    { onRequest: [app.authenticate] },
    async (request, reply) => {
      try {
        const data = await request.file();

        if (!data) {
          return reply.status(400).send({ erro: 'Arquivo não fornecido' });
        }

        const buffer = await data.toBuffer();
        const textoExtraido = buffer.toString('utf-8');

        const processo = await prisma.processo.create({
          data: {
            clienteId: (request as any).user.clienteId || 'teste',
            usuarioId: (request as any).user.id || 'teste',
            numeroProcesso: 'NOVO-' + Date.now(),
            tribunal: 'TBD',
            areaDireito: 'TBD',
            conteudo: textoExtraido.substring(0, 5000),
            status: 'novo',
          },
        });

        return reply.status(201).send({
          processoId: processo.id,
          nomeArquivo: data.filename,
          preview: textoExtraido.substring(0, 500) + '...',
        });
      } catch (erro: any) {
        console.error('Erro upload:', erro);
        return reply.status(400).send({ erro: erro.message });
      }
    }
  );

  app.get(
    '/api/v1/processos',
    { onRequest: [app.authenticate] },
    async (request, reply) => {
      try {
        const processos = await prisma.processo.findMany({
          where: { clienteId: (request as any).user.clienteId || 'teste' },
        });
        return reply.send({ processos });
      } catch (erro: any) {
        return reply.status(400).send({ erro: erro.message });
      }
    }
  );
}
