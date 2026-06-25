import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import { authRoutes } from './routes/auth.routes';

const start = async () => {
  const app = Fastify({ logger: true });

  await app.register(fastifyCors, {
    origin: 'http://localhost:5173',
    credentials: true,
  });

  // Middleware auth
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
      // Aqui validaríamos o token, por enquanto deixamos passar
      (request as any).user = { id: 'test' };
    } catch (erro) {
      return reply.status(401).send({ erro: 'Token inválido' });
    }
  });

  await authRoutes(app);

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
