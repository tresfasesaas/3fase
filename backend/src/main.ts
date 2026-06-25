import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyMultipart from '@fastify/multipart';
import { authRoutes } from './routes/auth.routes';
import { uploadRoutes } from './routes/upload.routes';

const start = async () => {
  const app = Fastify({ logger: true });

  await app.register(fastifyCors, {
    origin: 'http://localhost:5173',
    credentials: true,
  });

  await app.register(fastifyMultipart);

  app.decorate('authenticate', async (request: any, reply: any) => {
    try {
      const authHeader = request.headers.authorization;
      if (!authHeader) {
        return reply.status(401).send({ erro: 'Token não fornecido' });
      }
      const [, token] = authHeader.split(' ');
      if (!token) {
        return reply.status(401).send({ erro: 'Formato inválido' });
      }
      (request as any).user = { id: 'test', clienteId: 'cmqti9bc0000010w9du47n63o' };
    } catch (erro) {
      return reply.status(401).send({ erro: 'Token inválido' });
    }
  });

  await authRoutes(app);
  await uploadRoutes(app);

  app.get('/health', async () => {
    return { status: 'ok' };
  });

  app.listen({ port: 3000, host: '0.0.0.0' }, (err) => {
    if (err) {
      app.log.error(err);
      process.exit(1);
    }
    console.log('🚀 3Fase Backend rodando em http://localhost:3000');
  });
};

start();
