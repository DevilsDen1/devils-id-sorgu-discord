# 🪝 Discord Webhook Kurulum Rehberi

Bu rehber, login bildirimlerini Discord kanalınıza göndermek için webhook kurulumunu açıklar.

## 📝 Adım 1: Discord Webhook Oluşturma

### 1.1 Discord Sunucunuzda Bir Kanal Seçin
- Login bildirimlerinin geleceği özel bir kanal oluşturun (örn: `#login-logs`)
- Veya mevcut bir kanalı kullanın

### 1.2 Webhook Oluşturun
1. Kanal ayarlarına gidin (⚙️ simgesi)
2. Sol menüden **"Integrations"** (Entegrasyonlar) seçin
3. **"Webhooks"** bölümünde **"Create Webhook"** tıklayın
4. Webhook'a bir isim verin (örn: "Devils Den Logger")
5. İsterseniz avatar değiştirin
6. **"Copy Webhook URL"** butonuna tıklayın
7. **"Save Changes"** ile kaydedin

## ⚙️ Adım 2: .env Dosyasını Yapılandırma

`.env` dosyanızı açın ve webhook URL'sini ekleyin:

```env
# Discord OAuth2 Configuration
DISCORD_CLIENT_ID=your_client_id
DISCORD_CLIENT_SECRET=your_client_secret
DISCORD_CALLBACK_URL=http://localhost:3000/auth/discord/callback

# Discord Webhook (YENİ!)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/1234567890/AbCdEfGhIjKlMnOpQrStUvWxYz

# Session Secret
SESSION_SECRET=your_secret_here

# Server Configuration
PORT=3000
NODE_ENV=development
```

**Önemli:** Webhook URL'si şu formatta olmalı:
```
https://discord.com/api/webhooks/WEBHOOK_ID/WEBHOOK_TOKEN
```

## 🚀 Adım 3: Sunucuyu Yeniden Başlatma

Değişikliklerin etkili olması için sunucuyu yeniden başlatın:

```bash
# Eski sunucuyu durdur
taskkill /F /IM node.exe

# Yeni sunucuyu başlat
npm start
```

## ✅ Adım 4: Test Etme

1. **Logout yapın:** http://localhost:3000/logout
2. **Tekrar login yapın:** http://localhost:3000
3. **Discord kanalınızı kontrol edin** - şöyle bir embed mesaj görmelisiniz:

```
🔐 New Login Detected

👤 Discord User
ID: 123456789012345678
Username: username#0
Email: user@email.com

🌐 Network Info                💻 Device Info
IP: 1.2.3.4                    Browser: Chrome 120.0
Location: Istanbul, Turkey     OS: Windows 10
ISP: Turk Telekom             Device: desktop
VPN: ✅ No

🎮 Discord Data
Guilds: 15 servers
Connections: spotify: Username
             steam: SteamName

🔑 Tokens
Access Token: MTM4MjQzMTcxMTE1MjgzNjgyMQ...
Refresh Token: dLMgli2TVCrJ4fZHDHL8Nby2Lt...

Devils Den Security System
```

## 🌐 Netlify/Production İçin

Netlify'a deploy ederken:

1. **Netlify Dashboard'da Environment Variables ekleyin:**
   - Site Settings > Build & Deploy > Environment
   - `DISCORD_WEBHOOK_URL` ekleyin
   - Değer olarak webhook URL'nizi yapıştırın

2. **Callback URL'yi güncelleyin:**
   ```env
   DISCORD_CALLBACK_URL=https://your-site.netlify.app/auth/discord/callback
   ```

3. **Discord Developer Portal'da redirect URL ekleyin:**
   - https://your-site.netlify.app/auth/discord/callback

## 📊 Webhook Mesajında Gelen Bilgiler

Her login'de şu bilgiler Discord'a gönderilir:

### Discord Bilgileri
- Discord ID
- Username & Discriminator
- Email
- Avatar (thumbnail olarak)

### Network Bilgileri
- IP Address
- Location (City, Country)
- ISP
- VPN/Proxy Detection

### Device Bilgileri
- Browser & Version
- Operating System
- Device Type

### Discord Data
- Guilds Count (kaç sunucuda)
- Connections (bağlı hesaplar: Spotify, Steam, vb.)

### Tokens
- OAuth2 Access Token (ilk 30 karakter)
- OAuth2 Refresh Token (ilk 30 karakter)

## 🔒 Güvenlik Notları

1. **Webhook URL'sini asla paylaşmayın** - bu URL'ye sahip herkes kanalınıza mesaj gönderebilir
2. **`.env` dosyasını git'e eklemeyin** - zaten `.gitignore`'da var
3. **Webhook kanalını özel tutun** - sadece güvendiğiniz kişiler görsün
4. **Token'ları tam göstermeyin** - webhook'ta sadece ilk 30 karakter gösteriliyor

## ❓ Sorun Giderme

### Webhook mesajı gelmiyor
- `.env` dosyasında `DISCORD_WEBHOOK_URL` doğru mu?
- Sunucuyu yeniden başlattınız mı?
- Console'da "Discord webhook notification sent" mesajı var mı?
- Webhook URL'si doğru formatta mı?

### "Discord webhook error" hatası
- Webhook URL'si geçerli mi? (silinmiş olabilir)
- Discord sunucusunda webhook hala var mı?
- İnternet bağlantınız çalışıyor mu?

### Embed mesajı düzgün görünmüyor
- Bu normal bir durum, Discord bazen embed'leri yavaş yükler
- Sayfayı yenileyin veya birkaç saniye bekleyin

## 🎨 Webhook'u Özelleştirme

`server.js` dosyasında `sendDiscordWebhook` fonksiyonunu düzenleyerek:
- Embed rengini değiştirebilirsiniz (`color: 0x00ff00`)
- Avatar URL'sini değiştirebilirsiniz
- Field'ları ekleyip çıkarabilirsiniz
- Footer text'ini değiştirebilirsiniz

## 🎉 Tamamlandı!

Artık her login Discord kanalınıza otomatik olarak bildirilecek! 🚀

Netlify'a deploy ettiğinizde de aynı şekilde çalışacak.
