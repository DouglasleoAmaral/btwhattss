const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Criar cliente do WhatsApp
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Variável para armazenar o QR Code
let ultimoQR = null;
let botOnline = false;

// Evento: QR Code gerado
client.on('qr', (qr) => {
    ultimoQR = qr;
    console.log('📱 ESCANEIE O QR CODE:');
    qrcode.generate(qr, { small: true });
    console.log('Ou acesse: /qr para ver na interface');
});

// Evento: Conectado
client.on('ready', () => {
    botOnline = true;
    console.log('✅ BOT ESTÁ ONLINE!');
    console.log(`📱 Conectado como: ${client.info.pushname}`);
});

// Evento: Desconectado
client.on('disconnected', (reason) => {
    botOnline = false;
    console.log('❌ Bot desconectado:', reason);
});

// Evento: Mensagem recebida
client.on('message', async (message) => {
    try {
        const msg = message.body.toLowerCase().trim();
        const from = message.from;
        
        console.log(`📩 Mensagem de ${from}: ${msg}`);
        
        // COMANDOS DO BOT
        if (msg === 'oi' || msg === 'olá') {
            await message.reply('👋 Olá! Como posso ajudar você hoje?');
        }
        
        else if (msg === 'horário' || msg === 'hora') {
            const agora = new Date();
            const hora = agora.toLocaleTimeString('pt-BR');
            await message.reply(`🕐 Horário atual: ${hora}`);
        }
        
        else if (msg === 'clima') {
            await message.reply('🌤️ Temperatura em São Paulo: 25°C\n💧 Umidade: 60%');
        }
        
        else if (msg === 'ajuda') {
            await message.reply(
                '📋 *COMANDOS DISPONÍVEIS:*\n\n' +
                '• *oi* - Saudação\n' +
                '• *horário* - Hora atual\n' +
                '• *clima* - Informações do clima\n' +
                '• *ajuda* - Esta mensagem\n' +
                '• *teste* - Testar conexão'
            );
        }
        
        else if (msg === 'teste') {
            await message.reply('✅ Bot funcionando perfeitamente!');
        }
        
    } catch (error) {
        console.error('Erro ao processar mensagem:', error);
    }
});

// ROTA: Página inicial
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Bot WhatsApp</title>
            <style>
                body { font-family: Arial; text-align: center; padding: 50px; background: #075e54; color: white; }
                .card { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; color: #333; }
                .status { padding: 10px; border-radius: 5px; margin: 20px 0; }
                .online { background: #d4edda; color: #155724; }
                .offline { background: #f8d7da; color: #721c24; }
                button { background: #075e54; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; }
            </style>
        </head>
        <body>
            <div class="card">
                <h1>🤖 Bot WhatsApp</h1>
                <div id="status" class="status offline">⏳ Carregando...</div>
                <p>Status do Bot: <span id="statusText">Verificando...</span></p>
                <button onclick="verificarStatus()">🔄 Atualizar Status</button>
                <p style="margin-top:20px;font-size:12px;color:#888;">Bot rodando 24/7</p>
            </div>
            <script>
                async function verificarStatus() {
                    try {
                        const response = await fetch('/status');
                        const data = await response.json();
                        const statusDiv = document.getElementById('status');
                        const statusText = document.getElementById('statusText');
                        
                        if (data.online) {
                            statusDiv.className = 'status online';
                            statusDiv.innerHTML = '✅ BOT ONLINE';
                            statusText.textContent = '🟢 Conectado';
                        } else {
                            statusDiv.className = 'status offline';
                            statusDiv.innerHTML = '❌ BOT OFFLINE';
                            statusText.textContent = '🔴 Desconectado';
                        }
                    } catch (error) {
                        document.getElementById('status').innerHTML = '❌ Erro ao conectar';
                    }
                }
                verificarStatus();
                setInterval(verificarStatus, 30000);
            </script>
        </body>
        </html>
    `);
});

// ROTA: Status do bot
app.get('/status', (req, res) => {
    res.json({
        online: botOnline,
        nome: client.info ? client.info.pushname : 'Não conectado',
        timestamp: new Date().toISOString()
    });
});

// ROTA: QR Code (para escanear)
app.get('/qr', (req, res) => {
    if (ultimoQR) {
        res.send(`
            <html>
            <head><title>QR Code WhatsApp</title></head>
            <body style="text-align:center;padding:50px;font-family:Arial;">
                <h1>📱 Escaneie o QR Code</h1>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(ultimoQR)}" />
                <p>Abra o WhatsApp no celular > Menu > WhatsApp Web</p>
                <button onclick="location.reload()">🔄 Atualizar</button>
            </body>
            </html>
        `);
    } else {
        res.send('⏳ Aguardando QR Code ser gerado...');
    }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🌐 Servidor rodando na porta ${PORT}`);
    console.log(`📱 Acesse: http://localhost:${PORT}`);
});

// Iniciar WhatsApp
client.initialize();

// Manter bot ativo
setInterval(() => {
    if (botOnline) {
        console.log('💓 Bot ativo:', new Date().toLocaleTimeString());
    }
}, 60000);
