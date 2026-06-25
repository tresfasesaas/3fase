import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'seu_secret_aqui';

export class AuthService {
  static async signup(nome: string, email: string, senha: string, clienteNome: string) {
    try {
      const usuarioExistente = await prisma.usuario.findUnique({
        where: { email },
      });
      if (usuarioExistente) throw new Error('Email já cadastrado');

      const cliente = await prisma.cliente.create({
        data: {
          nome: clienteNome,
          email: email,
          cnpj: 'temp-' + Date.now(),
        },
      });

      const senhaHash = await bcrypt.hash(senha, 12);

      const usuario = await prisma.usuario.create({
        data: {
          nome,
          email,
          senha: senhaHash,
          papel: 'admin',
          clienteId: cliente.id,
        },
      });

      const accessToken = this.gerarAccessToken(usuario);
      const refreshToken = this.gerarRefreshToken(usuario);

      return {
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          papel: usuario.papel,
        },
        accessToken,
        refreshToken,
      };
    } catch (erro) {
      console.error('Erro signup:', erro);
      throw new Error('Erro ao criar conta');
    }
  }

  static async login(email: string, senha: string) {
    try {
      const usuario = await prisma.usuario.findUnique({
        where: { email },
        include: { cliente: true },
      });

      if (!usuario) throw new Error('Email ou senha incorretos');

      const senhaValida = await bcrypt.compare(senha, usuario.senha);
      if (!senhaValida) throw new Error('Email ou senha incorretos');

      if (!usuario.ativo) throw new Error('Usuário inativo');

      const accessToken = this.gerarAccessToken(usuario);
      const refreshToken = this.gerarRefreshToken(usuario);

      return {
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          papel: usuario.papel,
          clienteId: usuario.clienteId,
        },
        accessToken,
        refreshToken,
      };
    } catch (erro) {
      console.error('Erro login:', erro);
      throw erro;
    }
  }

  private static gerarAccessToken(usuario: any) {
    return jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        papel: usuario.papel,
        clienteId: usuario.clienteId,
      },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
  }

  private static gerarRefreshToken(usuario: any) {
    return jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  static verificarToken(token: string) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch {
      throw new Error('Token inválido');
    }
  }
}
