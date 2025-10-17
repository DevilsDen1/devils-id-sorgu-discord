# 🚀 Discord OAuth2 Setup Guide

Bu rehber, Discord OAuth2 entegrasyonunu nasıl kuracağınızı adım adım açıklar.

## 📝 Adım 1: Discord Application Oluşturma

1. **Discord Developer Portal'a gidin**
   - [https://discord.com/developers/applications](https://discord.com/developers/applications)
   - Discord hesabınızla giriş yapın

2. **Yeni Application oluşturun**
   - Sağ üstteki "New Application" butonuna tıklayın
   - Uygulamanıza bir isim verin (örn: "Devils Den Terminal")
   - "Create" butonuna tıklayın

## 🔑 Adım 2: Client ID ve Secret Alma

1. **General Information sayfasında**
   - Sol menüden "General Information" seçin
   - "APPLICATION ID" kısmını kopyalayın - bu sizin `CLIENT_ID`'niz
   - Bir yere not edin

2. **OAuth2 sayfasına gidin**
   - Sol menüden "OAuth2" seçin
   - "Client Secret" bölümünde "Reset Secret" butonuna tıklayın
   - Çıkan secret'ı kopyalayın - bu sizin `CLIENT_SECRET`'ınız
   - ⚠️ **ÖNEMLİ**: Bu secret'ı bir daha göremezsiniz, güvenli bir yere kaydedin!

## 🔄 Adım 3: Redirect URL Ekleme

1. **OAuth2 sayfasında**
   - "Redirects" bölümüne gidin
   - "Add Redirect" butonuna tıklayın
   - Şu URL'yi ekleyin: `http://localhost:3000/auth/discord/callback`
   - "Save Changes" butonuna tıklayın

## ⚙️ Adım 4: .env Dosyasını Yapılandırma

1. **Proje klasöründe `.env` dosyasını açın**

2. **Aşağıdaki değerleri doldurun:**

```env
DISCORD_CLIENT_ID=buraya_client_id_yapistir
DISCORD_CLIENT_SECRET=buraya_client_secret_yapistir
DISCORD_CALLBACK_URL=http://localhost:3000/auth/discord/callback
SESSION_SECRET=rastgele_uzun_bir_string_buraya
```

3. **SESSION_SECRET için rastgele bir string oluşturun**
   - Örnek: `my-super-secret-session-key-12345-change-this`
   - Veya online bir generator kullanın

## ✅ Adım 5: Test Etme

1. **Sunucuyu başlatın:**
   ```bash
   npm start
   ```

2. **Tarayıcıda açın:**
   ```
   http://localhost:3000
   ```

3. **"LOGIN WITH DISCORD" butonuna tıklayın**
   - Discord authorization sayfası açılacak
   - "Authorize" butonuna tıklayın
   - Dashboard'a yönlendirileceksiniz

4. **bilgi.sql dosyasını kontrol edin**
   - Proje klasöründe `bilgi.sql` dosyası oluşmuş olmalı
   - İçinde giriş bilgileriniz kayıtlı olmalı

## 🌐 Production (Canlı Sunucu) için Ayarlar

Eğer bu uygulamayı bir sunucuda yayınlayacaksanız:

1. **Discord Developer Portal'da yeni redirect URL ekleyin:**
   ```
   https://yourdomain.com/auth/discord/callback
   ```

2. **.env dosyasını güncelleyin:**
   ```env
   DISCORD_CALLBACK_URL=https://yourdomain.com/auth/discord/callback
   ```

3. **Güvenlik için:**
   - Güçlü bir SESSION_SECRET kullanın
   - HTTPS kullanın
   - .env dosyasını asla git'e eklemeyin

## ❓ Sorun Giderme

### "Invalid OAuth2 redirect_uri" hatası
- Discord Developer Portal'da redirect URL'yi doğru eklediğinizden emin olun
- URL'nin tam olarak eşleştiğinden emin olun (http vs https, trailing slash vb.)

### "Application not found" hatası
- CLIENT_ID'nin doğru olduğundan emin olun
- .env dosyasının doğru yüklendiğinden emin olun

### Giriş yapıldıktan sonra bilgi.sql'e kayıt olmuyor
- Dosya yazma izinlerini kontrol edin
- Console'da hata mesajlarına bakın

### VPN detection çalışmıyor
- ip-api.com servisi bazı IP'ler için VPN bilgisi sağlamayabilir
- Bu normal bir durumdur

## 📞 Destek

Sorun yaşarsanız:
1. Console loglarını kontrol edin
2. .env dosyasının doğru yapılandırıldığından emin olun
3. Discord Developer Portal ayarlarını tekrar kontrol edin

## 🎉 Başarılı Kurulum!

Artık sisteminiz hazır! Kullanıcılar Discord ile giriş yaptığında:
- ✅ Tüm bilgileri `bilgi.sql`'e kaydedilecek
- ✅ IP lokasyonu tespit edilecek
- ✅ VPN kontrolü yapılacak
- ✅ Browser ve cihaz bilgileri toplanacak
- ✅ Discord ID arama yapabilecekler
