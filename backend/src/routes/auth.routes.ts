import { FastifyInstance } from 'fastify';
import { AuthService } from '../services/auth.service';

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/v1/auth/signup', async (request, reply) => {
    try {
      const { nome, email, senha, clienteNome } = request.body as any;
      if (!nome || !email || !senha || !clienteNome) {
        return reply.status(400).send({ erro: 'Campos obrigatórios' });
      }
      const resultado = await AuthService.signup(nome, email, senha, clienteNome);
      return reply.status(201).send(resultado);
    } catch (erro: any) {
      return reply.status(400).send({ erro: erro.message });
    }
  });

  app.post('/api/v1/auth/login', async (request, reply) => {
    try {
      const { email, senha } = request.body as any;
      if (!email || !senha) {
        return reply.status(400).send({ erro: 'Email e senha obrigatórios' });
      }
      const resultado = await AuthService.login(email, senha);
      return reply.send(resultado);
    } catch (erro: any) {
      return reply.status(401).send({ erro: erro.message });
    }
  });

  app.get(
    '/api/v1/auth/me',
    { onRequest: [app.authenticate] },
    async (request, reply) => {
      return reply.send({ usuario: (request as any).user });
    }
  );
}
