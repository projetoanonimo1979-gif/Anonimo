const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Configuração do WebSocket para permitir qualquer conexão de celulares
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

const PORT = process.env.PORT || 3000;

// Rota de Saúde (Para o Render.com saber que o robô está vivo)
app.get('/', (req, res) => {
  res.send('P2P Relay Server is running.');
});

// Lógica Fundamental de Sinalização "Cega" (Mule-Routing)
io.on('connection', (socket) => {
  console.log(`[+] Novo celular conectado na praça pública: ${socket.id}`);

  // Passo 1: O Celular pede para entrar na Sala com o nome da Máscara
  socket.on('join_room', (roomID) => {
    socket.join(roomID);
    console.log(`Celular ${socket.id} entrou na sala Oculta: ${roomID}`);
  });

  // Passo 2: O Celular envia a sua Chave "SDP" GIGANTE Criptografada
  socket.on('signal', (data) => {
    const { roomID, payload } = data;
    // O Servidor pega o envelope e joga pra todo mundo que estiver nessa mesma sala (Exceto quem mandou)
    socket.to(roomID).emit('signal', payload);
    console.log(`Chaves roteadas com sucesso na sala: ${roomID}`);
  });

  // Passo 3: O Celular fecha a aba assim que o WebRTC conectar P2P, aliviando o servidor.
  socket.on('disconnect', () => {
    console.log(`[-] Celular desconectado (Presume-se Túnel Fechado): ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`O Porteiro P2P está pronto na porta ${PORT}`);
});
