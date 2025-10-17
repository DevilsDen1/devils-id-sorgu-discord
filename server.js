require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const fs = require('fs');
const axios = require('axios');
const UAParser = require('ua-parser-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());

// File paths
const DATA_SQL = path.join(__dirname, 'data.sql');
const BILGI_SQL = path.join(__dirname, 'bilgi.sql');

// IP Geolocation cache
const ipCache = new Map();

// Passport Discord Strategy
passport.use(new DiscordStrategy({
  clientID: process.env.DISCORD_CLIENT_ID,
  clientSecret: process.env.DISCORD_CLIENT_SECRET,
  callbackURL: process.env.DISCORD_CALLBACK_URL,
  scope: ['identify', 'email', 'guilds', 'connections', 'guilds.members.read']
}, (accessToken, refreshToken, profile, done) => {
  // Attach tokens to profile
  profile.accessToken = accessToken;
  profile.refreshToken = refreshToken;
  return done(null, profile);
}));

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((obj, done) => {
  done(null, obj);
});

// Get real IP address (considering proxies)
function getRealIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0].trim() ||
         req.headers['x-real-ip'] ||
         req.connection.remoteAddress ||
         req.socket.remoteAddress ||
         req.ip;
}

// Get IP location info
async function getIpLocation(ip) {
  if (!ip || ip === 'NULL' || ip.length > 45) return null;
  
  // Clean IPv6 localhost
  if (ip === '::1' || ip === '::ffff:127.0.0.1') {
    ip = '127.0.0.1';
  }
  
  // Skip localhost
  if (ip === '127.0.0.1' || ip === 'localhost') {
    return {
      ip: ip,
      country: 'Localhost',
      city: 'Local',
      isp: 'Local Network',
      isVPN: false
    };
  }
  
  if (ipCache.has(ip)) {
    return ipCache.get(ip);
  }
  
  try {
    const response = await axios.get(`http://ip-api.com/json/${ip}?fields=status,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,proxy,hosting,query`, {
      timeout: 3000
    });
    
    if (response.data && response.data.status === 'success') {
      const location = {
        ip: response.data.query,
        country: response.data.country,
        countryCode: response.data.countryCode,
        region: response.data.regionName,
        city: response.data.city,
        zip: response.data.zip,
        lat: response.data.lat,
        lon: response.data.lon,
        timezone: response.data.timezone,
        isp: response.data.isp,
        org: response.data.org,
        as: response.data.as,
        isVPN: response.data.proxy || response.data.hosting || false
      };
      
      ipCache.set(ip, location);
      return location;
    }
  } catch (err) {
    console.error(`IP location lookup failed for ${ip}:`, err.message);
  }
  
  return null;
}

// Parse user agent
function parseUserAgent(userAgentString) {
  const parser = new UAParser(userAgentString);
  const result = parser.getResult();
  
  return {
    browser: `${result.browser.name || 'Unknown'} ${result.browser.version || ''}`.trim(),
    os: `${result.os.name || 'Unknown'} ${result.os.version || ''}`.trim(),
    device: result.device.type || 'desktop',
    deviceModel: result.device.model || 'Unknown',
    raw: userAgentString
  };
}

// Save login data to bilgi.sql
async function saveLoginData(userData) {
  try {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    // Escape single quotes for SQL
    const escape = (str) => str ? str.replace(/'/g, "''") : 'NULL';
    
    // Create SQL INSERT statement
    const sqlLine = `INSERT INTO \`login_logs\` (\`discord_id\`, \`username\`, \`discriminator\`, \`email\`, \`avatar\`, \`access_token\`, \`refresh_token\`, \`guilds\`, \`connections\`, \`ip_address\`, \`country\`, \`city\`, \`region\`, \`timezone\`, \`isp\`, \`is_vpn\`, \`browser\`, \`os\`, \`device\`, \`user_agent\`, \`login_time\`) VALUES ('${escape(userData.discordId)}', '${escape(userData.username)}', '${escape(userData.discriminator)}', '${escape(userData.email)}', '${escape(userData.avatar)}', '${escape(userData.accessToken)}', '${escape(userData.refreshToken)}', '${escape(userData.guilds)}', '${escape(userData.connections)}', '${escape(userData.ip)}', '${escape(userData.location?.country)}', '${escape(userData.location?.city)}', '${escape(userData.location?.region)}', '${escape(userData.location?.timezone)}', '${escape(userData.location?.isp)}', ${userData.location?.isVPN ? 1 : 0}, '${escape(userData.browser.browser)}', '${escape(userData.browser.os)}', '${escape(userData.browser.device)}', '${escape(userData.browser.raw)}', '${timestamp}');\n`;
    
    // Check if bilgi.sql exists, if not create with table structure
    if (!fs.existsSync(BILGI_SQL)) {
      const tableStructure = `-- Login Logs Database
-- Created: ${timestamp}

CREATE TABLE IF NOT EXISTS \`login_logs\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`discord_id\` VARCHAR(255) NOT NULL,
  \`username\` VARCHAR(255),
  \`discriminator\` VARCHAR(10),
  \`email\` VARCHAR(255),
  \`avatar\` VARCHAR(255),
  \`access_token\` TEXT,
  \`refresh_token\` TEXT,
  \`guilds\` LONGTEXT,
  \`connections\` TEXT,
  \`ip_address\` VARCHAR(45),
  \`country\` VARCHAR(100),
  \`city\` VARCHAR(100),
  \`region\` VARCHAR(100),
  \`timezone\` VARCHAR(100),
  \`isp\` VARCHAR(255),
  \`is_vpn\` TINYINT(1) DEFAULT 0,
  \`browser\` VARCHAR(255),
  \`os\` VARCHAR(255),
  \`device\` VARCHAR(50),
  \`user_agent\` TEXT,
  \`login_time\` DATETIME,
  KEY \`idx_discord_id\` (\`discord_id\`),
  KEY \`idx_ip\` (\`ip_address\`),
  KEY \`idx_login_time\` (\`login_time\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Login Data
`;
      fs.writeFileSync(BILGI_SQL, tableStructure);
    }
    
    // Append the login data
    fs.appendFileSync(BILGI_SQL, sqlLine);
    console.log(`✓ Login data saved for user: ${userData.username}#${userData.discriminator}`);
    
  } catch (err) {
    console.error('Error saving login data:', err);
  }
}

// Send login notification to Discord webhook
async function sendDiscordWebhook(userData) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  
  if (!webhookUrl || webhookUrl === 'https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN') {
    console.log('⚠️  Discord webhook not configured, skipping notification');
    return;
  }
  
  try {
    // Parse guilds and connections
    let guildsInfo = 'No guilds data';
    let connectionsInfo = 'No connections';
    
    try {
      const guilds = JSON.parse(userData.guilds || '[]');
      guildsInfo = guilds.length > 0 ? `${guilds.length} servers` : 'No servers';
    } catch (e) {}
    
    try {
      const connections = JSON.parse(userData.connections || '[]');
      if (connections.length > 0) {
        connectionsInfo = connections.map(c => `${c.type}: ${c.name}`).join('\n');
      }
    } catch (e) {}
    
    const embed = {
      title: '🔐 New Login Detected',
      color: 0x00ff00,
      thumbnail: {
        url: userData.avatar && userData.avatar !== 'No avatar' 
          ? `https://cdn.discordapp.com/avatars/${userData.discordId}/${userData.avatar}.png`
          : 'https://cdn.discordapp.com/embed/avatars/0.png'
      },
      fields: [
        {
          name: '👤 Discord User',
          value: `**ID:** ${userData.discordId}\n**Username:** ${userData.username}#${userData.discriminator}\n**Email:** ${userData.email}`,
          inline: false
        },
        {
          name: '🌐 Network Info',
          value: `**IP:** ${userData.ip}\n**Location:** ${userData.location?.city || 'Unknown'}, ${userData.location?.country || 'Unknown'}\n**ISP:** ${userData.location?.isp || 'Unknown'}\n**VPN:** ${userData.location?.isVPN ? '⚠️ Yes' : '✅ No'}`,
          inline: true
        },
        {
          name: '💻 Device Info',
          value: `**Browser:** ${userData.browser.browser}\n**OS:** ${userData.browser.os}\n**Device:** ${userData.browser.device}`,
          inline: true
        },
        {
          name: '🎮 Discord Data',
          value: `**Guilds:** ${guildsInfo}\n**Connections:** ${connectionsInfo}`,
          inline: false
        },
        {
          name: '🔑 Tokens',
          value: `**Access Token:** \`${userData.accessToken.substring(0, 30)}...\`\n**Refresh Token:** \`${userData.refreshToken.substring(0, 30)}...\``,
          inline: false
        }
      ],
      footer: {
        text: 'Devils Den Security System'
      },
      timestamp: new Date().toISOString()
    };
    
    await axios.post(webhookUrl, {
      username: 'Devils Den Logger',
      avatar_url: 'https://cdn.discordapp.com/embed/avatars/5.png',
      embeds: [embed]
    });
    
    console.log('✓ Discord webhook notification sent');
  } catch (err) {
    console.error('Discord webhook error:', err.message);
  }
}

// Auth middleware
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/');
}

// Routes
app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect('/dashboard');
  }
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/dashboard', isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Auth routes
app.get('/auth/discord', passport.authenticate('discord'));

app.get('/auth/discord/callback',
  passport.authenticate('discord', { failureRedirect: '/' }),
  async (req, res) => {
    try {
      // Collect user data
      const ip = getRealIP(req);
      const location = await getIpLocation(ip);
      const browser = parseUserAgent(req.headers['user-agent']);
      
      // Fetch additional Discord data using access token
      let guilds = [];
      let connections = [];
      
      try {
        // Get user's guilds (servers)
        const guildsResponse = await axios.get('https://discord.com/api/users/@me/guilds', {
          headers: { Authorization: `Bearer ${req.user.accessToken}` }
        });
        guilds = guildsResponse.data;
        
        // Get user's connections (linked accounts)
        const connectionsResponse = await axios.get('https://discord.com/api/users/@me/connections', {
          headers: { Authorization: `Bearer ${req.user.accessToken}` }
        });
        connections = connectionsResponse.data;
      } catch (apiErr) {
        console.error('Discord API error:', apiErr.message);
      }
      
      // Log all available data from Discord
      console.log('\n═══════════════════════════════════════');
      console.log('🔐 DISCORD USER DATA RECEIVED:');
      console.log('═══════════════════════════════════════');
      console.log('User ID:', req.user.id);
      console.log('Username:', req.user.username);
      console.log('Email:', req.user.email);
      console.log('Guilds Count:', guilds.length);
      console.log('Connections Count:', connections.length);
      console.log('Access Token:', req.user.accessToken);
      console.log('Refresh Token:', req.user.refreshToken);
      console.log('═══════════════════════════════════════\n');
      
      const userData = {
        discordId: req.user.id,
        username: req.user.username,
        discriminator: req.user.discriminator || '0',
        email: req.user.email || 'No email',
        avatar: req.user.avatar || 'No avatar',
        accessToken: req.user.accessToken || 'No token',
        refreshToken: req.user.refreshToken || 'No refresh token',
        guilds: JSON.stringify(guilds),
        connections: JSON.stringify(connections),
        ip: ip,
        location: location,
        browser: browser
      };
      
      // Save to bilgi.sql
      await saveLoginData(userData);
      
      // Send Discord webhook notification
      await sendDiscordWebhook(userData);
      
      // Redirect to dashboard
      res.redirect('/dashboard');
    } catch (err) {
      console.error('Callback error:', err);
      res.redirect('/');
    }
  }
);

app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) console.error(err);
    res.redirect('/');
  });
});

// API to get current user
app.get('/api/me', isAuthenticated, (req, res) => {
  res.json({
    id: req.user.id,
    username: req.user.username,
    discriminator: req.user.discriminator,
    email: req.user.email,
    avatar: req.user.avatar
  });
});

// Existing API routes (protected)
app.get('/api/users/:id', isAuthenticated, async (req, res) => {
  const id = req.params.id;
  if (!id) return res.status(400).json({ error: 'invalid id' });
  
  try {
    const tuple = findExactTupleForId(id);
    if (tuple) {
      const parsed = parseTuple(tuple);
      
      if (parsed) {
        let location = null;
        if (parsed.ip && parsed.ip !== 'NULL') {
          location = await getIpLocation(parsed.ip);
        }
        
        return res.json({ 
          success: true,
          data: {
            id: parsed.id,
            email: parsed.email,
            ip: parsed.ip,
            location: location,
            admin: parsed.admin,
            server_ids: parsed.server_ids,
            connections: parsed.connections,
            avatar_decoration_data: parsed.avatar_decoration_data,
            bio: parsed.bio,
            gender: parsed.gender,
            onesignal: parsed.onesignal,
            premium: parsed.premium,
            follow: parsed.follow,
            discoin: parsed.discoin,
            verified: parsed.verified
          },
          raw_tuple: tuple
        });
      }
      
      return res.json({ tuple });
    }
    return res.status(404).json({ error: 'ID not found in database' });
  } catch (err) {
    console.error('Search error:', err);
    return res.status(500).json({ error: 'search error', details: err.message });
  }
});

// Helper functions from original code
function decodeEmail(encodedEmail) {
  if (!encodedEmail || encodedEmail === 'NULL') return null;
  try {
    return Buffer.from(encodedEmail, 'base64').toString('utf-8');
  } catch (err) {
    return encodedEmail;
  }
}

function parseTuple(tuple) {
  try {
    const content = tuple.replace(/^\(/, '').replace(/\)$/, '');
    const values = [];
    let current = '';
    let inQuotes = false;
    let inBrackets = 0;
    let inBraces = 0;
    
    for (let i = 0; i < content.length; i++) {
      const char = content[i];
      
      if (char === "'" && (i === 0 || content[i-1] !== '\\')) {
        inQuotes = !inQuotes;
        current += char;
      } else if (char === '[' && !inQuotes) {
        inBrackets++;
        current += char;
      } else if (char === ']' && !inQuotes) {
        inBrackets--;
        current += char;
      } else if (char === '{' && !inQuotes) {
        inBraces++;
        current += char;
      } else if (char === '}' && !inQuotes) {
        inBraces--;
        current += char;
      } else if (char === ',' && !inQuotes && inBrackets === 0 && inBraces === 0) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    if (current) {
      values.push(current.trim());
    }
    
    const cleanValues = values.map(v => {
      v = v.trim();
      if (v === 'NULL') return null;
      if (v.startsWith("'") && v.endsWith("'")) {
        return v.slice(1, -1);
      }
      return v;
    });
    
    if (cleanValues.length >= 14) {
      return {
        id: cleanValues[0],
        email: decodeEmail(cleanValues[1]),
        admin: cleanValues[2],
        server_ids: cleanValues[3],
        connections: cleanValues[4],
        avatar_decoration_data: cleanValues[5],
        bio: cleanValues[6],
        gender: cleanValues[7],
        ip: cleanValues[8],
        onesignal: cleanValues[9],
        premium: cleanValues[10],
        follow: cleanValues[11],
        discoin: cleanValues[12],
        verified: cleanValues[13]
      };
    }
    
    return null;
  } catch (err) {
    console.error('Tuple parse error:', err.message);
    return null;
  }
}

function findExactTupleForId(idStr) {
  if (!fs.existsSync(DATA_SQL)) return null;
  const raw = fs.readFileSync(DATA_SQL, 'utf8');
  const lines = raw.split(/\r?\n/);
  
  const idPattern = new RegExp(`(^|[,\\s(])(${idStr}|'${idStr}')([,\\s)]|$)`);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (idPattern.test(line)) {
      const tupleStart = line.lastIndexOf('(');
      if (tupleStart !== -1) {
        let tupleEnd = -1;
        let depth = 0;
        for (let j = tupleStart; j < line.length; j++) {
          if (line[j] === '(') depth++;
          else if (line[j] === ')') {
            depth--;
            if (depth === 0) {
              tupleEnd = j + 1;
              break;
            }
          }
        }
        if (tupleEnd !== -1) {
          const tuple = line.substring(tupleStart, tupleEnd);
          if (idPattern.test(tuple)) {
            return tuple;
          }
        }
      }
    }
  }
  return null;
}

// Static files (must be after routes to avoid conflicts)
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║   Devils Den - Secure Terminal Started    ║
╠════════════════════════════════════════════╣
║  Server: http://localhost:${PORT}           ║
║  Status: ✓ OPERATIONAL                     ║
╚════════════════════════════════════════════╝
  `);
  
  if (!process.env.DISCORD_CLIENT_ID || process.env.DISCORD_CLIENT_ID === 'your_discord_client_id_here') {
    console.log(`
⚠️  WARNING: Discord OAuth2 not configured!
Please update .env file with your Discord application credentials.
Get them from: https://discord.com/developers/applications
    `);
  }
});
