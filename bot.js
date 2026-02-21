const { Client, GatewayIntentBits } = require('discord.js');
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc } = require('firebase/firestore');

// 1. Firebase Veritabanı Ayarları (Tarayıcı kodumuzla birebir aynı!)
const firebaseConfig = {
    apiKey: "AIzaSyDm6dV9vCAUfMHZk8RYqBagvtuhYH1VSSQ",
    authDomain: "osm-ligimiz.firebaseapp.com",
    projectId: "osm-ligimiz",
    storageBucket: "osm-ligimiz.firebasestorage.app",
    messagingSenderId: "444585494345",
    appId: "1:444585494345:web:4e6a4d4bbf9a742e1b7c98",
    measurementId: "G-Q5HB2DDZCB"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 2. Discord Bot Ayarları (Sadece mesajları okuma ve sunucu erişimi var)
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Senin Verdiğin Şifreler ve Kanallar
const TOKEN = 'MTQ3NDkwMDQ4MDM3ODQwOTE0NA.GUhDk6.70p0xzsCoVnhxxACA5CcRIueLOlKqntWpyvwb0';
const KANAL_ID = '1474679260382760980';

client.once('ready', () => {
    console.log(`\n===========================================`);
    console.log(`🤖 BOT AKTİF: [${client.user.tag}]`);
    console.log(`📡 Discord kanalını (${KANAL_ID}) anlık olarak dinliyor...`);
    console.log(`===========================================\n`);
});

client.on('messageCreate', async (message) => {
    // 1- Eğer yazan kişi "Bot" ise, o mesajı atla ve işleme sokma
    if (message.author.bot) return;

    // 2- Sadece belirlediğin kanal (Basın Açıklamaları kanalı) ise veriyi al!
    if (message.channelId === KANAL_ID) {

        // Gönderen kişinin adını al (Sunucu ismi varsa sunucu ismini, yoksa orjinal ismini alır)
        let username = message.member?.nickname || message.member?.displayName || message.author.username;
        let pressText = message.content;

        // Biri resim veya video atmışsa açıklamasına ufak bir not düşelim
        if (message.attachments.size > 0) {
            pressText += ' [📎 Medya Gönderisi İçeriyor]';
        }

        try {
            // VEEEE saniyesinde Firebase "press" (Basın Odası) kutusuna fırlatalım!
            await addDoc(collection(db, 'press'), {
                manager: username, // Discord'taki ismi (Menajer Kısmına yazar)
                team: 'Saha Dışı / Discord', // Kullanıcıların Discord'dan yazdığı belli olsun
                quote: pressText, // Bildirdiği mesaj (Tırnak içindeki ana haber metni)
                color: '#5865F2', // Discord'un o meşhur Mor / Mavi logosu rengi
                likes: 0,
                likedBy: [],
                comments: [],
                date: new Date().toLocaleDateString('tr-TR') + ' - ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
                timestamp: Date.now()
            });

            console.log(`✅ [BAŞARILI] Bildiri siteye eklendi: ${username} -> ${pressText.substring(0, 40)}...`);

            // Siteye gönderildiğinde ve işlendiğinde kanaldaki o mesaja "Gazete" (📰) emojisi bıraksın!
            await message.react('📰');

        } catch (error) {
            console.error('❌ Firebase veritabanına gönderilirken bir hata oluştu!', error);
        }
    }
});

// Botu şifreyle sisteme sok!
client.login(TOKEN);
