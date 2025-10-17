# Devils Den - Secure Data Access Terminal

Advanced Discord user lookup system with OAuth2 authentication and comprehensive user tracking.

## 🔐 Features

- **Discord OAuth2 Authentication** - Secure login with Discord
- **User Activity Tracking** - All logins saved to `bilgi.sql`
- **IP Geolocation** - Real-time location tracking
- **VPN/Proxy Detection** - Identify VPN and proxy usage
- **Browser Fingerprinting** - Track browser, OS, and device info
- **Discord ID Lookup** - Search Discord user database
- **Comprehensive Logging** - All data stored in SQL format

## 📋 Setup

### Prerequisites
- Node.js (14+)
- Discord Application (for OAuth2)

### Installation

1. **Clone or download the project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Discord OAuth2**
   
   a. Go to [Discord Developer Portal](https://discord.com/developers/applications)
   
   b. Create a new application
   
   c. Go to OAuth2 settings and add redirect URL:
      ```
      http://localhost:3000/auth/discord/callback
      ```
   
   d. Copy your Client ID and Client Secret

4. **Configure Environment Variables**
   
   Copy `.env.example` to `.env` and fill in your Discord credentials:
   ```env
   DISCORD_CLIENT_ID=your_client_id_here
   DISCORD_CLIENT_SECRET=your_client_secret_here
   DISCORD_CALLBACK_URL=http://localhost:3000/auth/discord/callback
   SESSION_SECRET=generate_a_random_string_here
   ```

5. **Run the server**
   ```bash
   npm start
   ```

6. **Open in browser**
   ```
   http://localhost:3000
   ```

## 📊 Data Collection

When a user logs in via Discord, the following data is automatically collected and saved to `bilgi.sql`:

- Discord ID
- Username & Discriminator
- Email address
- Avatar URL
- IP Address
- Country, City, Region
- Timezone
- ISP (Internet Service Provider)
- VPN/Proxy detection
- Browser name and version
- Operating System
- Device type
- Full User-Agent string
- Login timestamp

## 🗄️ Database Structure

The `bilgi.sql` file contains a `login_logs` table with the following structure:

```sql
CREATE TABLE `login_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `discord_id` VARCHAR(255) NOT NULL,
  `username` VARCHAR(255),
  `discriminator` VARCHAR(10),
  `email` VARCHAR(255),
  `avatar` VARCHAR(255),
  `ip_address` VARCHAR(45),
  `country` VARCHAR(100),
  `city` VARCHAR(100),
  `region` VARCHAR(100),
  `timezone` VARCHAR(100),
  `isp` VARCHAR(255),
  `is_vpn` TINYINT(1) DEFAULT 0,
  `browser` VARCHAR(255),
  `os` VARCHAR(255),
  `device` VARCHAR(50),
  `user_agent` TEXT,
  `login_time` DATETIME
);
```

## 🔍 Usage

1. Visit the site - you'll see the login page
2. Click "LOGIN WITH DISCORD"
3. Authorize the application
4. You'll be redirected to the dashboard
5. Your login info is automatically saved to `bilgi.sql`
6. Use the search feature to lookup Discord IDs

## ⚠️ Security Notice

This application collects and stores user data. Make sure to:
- Keep your `.env` file secure
- Don't commit `.env` to version control
- Comply with data protection regulations (GDPR, etc.)
- Inform users about data collection
- Secure your `bilgi.sql` file

## 📝 Files

- `server.js` - Main server with OAuth2 and tracking
- `bilgi.sql` - Login logs database (auto-created)
- `data.sql` - Discord user database for lookup
- `public/login.html` - Login page
- `public/index.html` - Dashboard/search page
- `.env` - Configuration (not in git)

## 🛠️ Development

```bash
npm run dev  # Run with nodemon for auto-reload
```

## 📄 License

MIT
