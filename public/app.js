const el = id => document.getElementById(id);
const btn = el('btn');
const input = el('userId');
const result = el('result');
let queryCount = 0;

// Helper to format user data for display
function formatUserData(data) {
  let output = '';
  
  // Primary Information
  output += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
  output += '📋 PRIMARY INFORMATION\n';
  output += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
  output += `Discord ID: ${data.id || 'N/A'}\n`;
  output += `Email: ${data.email || 'N/A'}\n`;
  output += `Verified: ${data.verified === '1' ? '✓ Yes' : '✗ No'}\n`;
  output += `Premium: ${data.premium ? '✓ Yes' : '✗ No'}\n`;
  
  // IP Information
  if (data.ip) {
    output += '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
    output += '🌐 IP ADDRESS INFORMATION\n';
    output += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
    output += `IP Address: ${data.ip}\n`;
    
    if (data.location) {
      output += '\n📍 GEOLOCATION DATA:\n';
      output += `Country: ${data.location.country || 'N/A'} (${data.location.countryCode || 'N/A'})\n`;
      output += `Region: ${data.location.region || 'N/A'}\n`;
      output += `City: ${data.location.city || 'N/A'}\n`;
      if (data.location.zip) output += `ZIP Code: ${data.location.zip}\n`;
      output += `Coordinates: ${data.location.lat || 'N/A'}, ${data.location.lon || 'N/A'}\n`;
      output += `Timezone: ${data.location.timezone || 'N/A'}\n`;
      output += `\n🏢 ISP INFORMATION:\n`;
      output += `ISP: ${data.location.isp || 'N/A'}\n`;
      output += `Organization: ${data.location.org || 'N/A'}\n`;
      output += `AS: ${data.location.as || 'N/A'}\n`;
    } else {
      output += '⚠️ Location data unavailable\n';
    }
  }
  
  // Additional Information
  if (data.bio || data.connections !== '[]' || data.server_ids !== '[]') {
    output += '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
    output += '📝 ADDITIONAL INFORMATION\n';
    output += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';
    
    if (data.bio && data.bio !== 'NULL') {
      output += `Bio: ${data.bio}\n`;
    }
    
    if (data.connections && data.connections !== '[]') {
      output += `Connections: ${data.connections}\n`;
    }
    
    if (data.server_ids && data.server_ids !== '[]') {
      try {
        const serverCount = JSON.parse(data.server_ids).length;
        output += `Server Count: ${serverCount}\n`;
      } catch (e) {
        output += `Server IDs: ${data.server_ids}\n`;
      }
    }
    
    if (data.onesignal) {
      output += `OneSignal: ${data.onesignal}\n`;
    }
  }
  
  return output;
}

function typeWriter(element, text, speed = 30) {
  let i = 0;
  return new Promise(resolve => {
    function type() {
      if (i < text.length) {
        element.innerHTML += text.charAt(i);
        i++;
        setTimeout(type, speed);
      } else {
        resolve();
      }
    }
    type();
  });
}

async function updateQueryCount() {
  queryCount++;
  document.querySelector('.query-count').textContent = queryCount;
}

async function searchUser(id) {
  btn.disabled = true;
  
  // Clear previous results with matrix effect
  result.style.opacity = '0';
  await new Promise(r => setTimeout(r, 300));
  
  result.innerHTML = '';
  result.style.opacity = '1';
  
  const loadingContainer = document.createElement('div');
  loadingContainer.className = 'loading';
  result.appendChild(loadingContainer);

  await typeWriter(loadingContainer, '> INITIALIZING SEARCH PROTOCOL');
  await new Promise(r => setTimeout(r, 500));
  await typeWriter(loadingContainer, '\n> ACCESSING SECURE DATABASE');
  await new Promise(r => setTimeout(r, 300));
  await typeWriter(loadingContainer, '\n> EXECUTING QUERY');
  
  const loadingChars = ['▀', '▄', '▌', '▐'];
  let loadingFrame = 0;
  const dots = document.createElement('span');
  dots.className = 'dots';
  loadingContainer.appendChild(dots);
  
  const loadingInterval = setInterval(() => {
    dots.textContent = ` ${loadingChars[loadingFrame]}${loadingChars[loadingFrame]}${loadingChars[loadingFrame]}`;
    loadingFrame = (loadingFrame + 1) % loadingChars.length;
  }, 100);

  try {
    await new Promise(r => setTimeout(r, 1000)); // Dramatic pause
    const res = await fetch(`/api/users/${encodeURIComponent(id)}`);
    const data = await res.json();
    
    clearInterval(loadingInterval);
    await updateQueryCount();
    
    result.innerHTML = '';
    
    if (!res.ok) {
      const errorMsg = `
        [ACCESS_DENIED]
        ---------------
        ERROR_CODE: ${res.status}
        MESSAGE: ${data.error || 'AUTHENTICATION_FAILURE'}
        TIMESTAMP: ${new Date().toISOString()}
        ---------------
        [END_ERROR_LOG]`;
      const errorEl = document.createElement('div');
      errorEl.className = 'error';
      result.appendChild(errorEl);
      await typeWriter(errorEl, errorMsg, 20);
      return;
    }

    if (data.success && data.data) {
      const formatted = formatUserData(data.data);
      const successMsg = `
[DATA_RETRIEVAL_SUCCESSFUL]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TARGET_ID: ${id}
TIMESTAMP: ${new Date().toISOString()}
STATUS: ✓ AUTHENTICATED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${formatted}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[END_TRANSMISSION]`;
      await typeWriter(result, successMsg, 15);
    } else if (data.tuple) {
      // Fallback for old format
      const successMsg = `
[DATA_FOUND]
-----------------
TARGET_ID: ${id}
TIMESTAMP: ${new Date().toISOString()}
STATUS: AUTHENTICATED
-----------------
${data.tuple}
-----------------
[END_TRANSMISSION]`;
      await typeWriter(result, successMsg, 20);
    } else {
      const notFoundMsg = `
        [ERROR]
        ---------------
        TARGET_ID: ${id}
        STATUS: NOT_FOUND
        MESSAGE: No matching records in database
        TIMESTAMP: ${new Date().toISOString()}
        ---------------
        [END_ERROR_LOG]`;
      const errorEl = document.createElement('div');
      errorEl.className = 'error';
      result.appendChild(errorEl);
      await typeWriter(errorEl, notFoundMsg, 20);
    }
  } catch (err) {
    clearInterval(loadingInterval);
    const errorMsg = `
      [SYSTEM_ERROR]
      ---------------
      TYPE: FATAL
      MESSAGE: ${err.message}
      TIMESTAMP: ${new Date().toISOString()}
      ---------------
      [END_ERROR_LOG]`;
    const errorEl = document.createElement('div');
    errorEl.className = 'error';
    result.innerHTML = '';
    result.appendChild(errorEl);
    await typeWriter(errorEl, errorMsg, 20);
  } finally {
    btn.disabled = false;
  }
}

// Matrix rain effect for transitions
function createMatrixRain() {
  const chars = '0123456789ABCDEF';
  const rainEl = document.createElement('div');
  rainEl.style.position = 'fixed';
  rainEl.style.top = '0';
  rainEl.style.left = '0';
  rainEl.style.width = '100%';
  rainEl.style.height = '100%';
  rainEl.style.background = 'transparent';
  rainEl.style.pointerEvents = 'none';
  rainEl.style.zIndex = '1000';
  document.body.appendChild(rainEl);

  const columns = Math.floor(window.innerWidth / 20);
  const drops = Array(columns).fill(0);

  function draw() {
    const ctx = document.createElement('div');
    ctx.style.position = 'absolute';
    ctx.style.color = '#0f0';
    ctx.style.fontSize = '1.2em';
    ctx.style.fontFamily = 'monospace';
    ctx.style.textShadow = '0 0 5px #0f0';
    
    for(let i = 0; i < drops.length; i++) {
      const text = chars[Math.floor(Math.random() * chars.length)];
      ctx.style.left = i * 20 + 'px';
      ctx.style.top = drops[i] * 20 + 'px';
      ctx.textContent = text;
      rainEl.appendChild(ctx);
      
      if(drops[i] * 20 > window.innerHeight && Math.random() > 0.975)
        drops[i] = 0;
      drops[i]++;
    }
  }

  const interval = setInterval(draw, 50);
  setTimeout(() => {
    clearInterval(interval);
    rainEl.remove();
  }, 2000);
}

// Event Listeners
btn.addEventListener('click', () => {
  const id = input.value.trim();
  if (!id) {
    result.innerHTML = '<span class="error">[ERROR] MISSING_INPUT: Please enter TARGET_ID</span>';
    input.focus();
    return;
  }
  createMatrixRain();
  searchUser(id);
});

input.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !btn.disabled) {
    btn.click();
  }
});

// Initial system status messages
const initMessages = [
  '> INITIALIZING SYSTEM...',
  '> LOADING SECURE PROTOCOLS...',
  '> ESTABLISHING DATABASE CONNECTION...',
  '> SYSTEM READY',
  '> AWAITING USER INPUT...'
];

async function initializeSystem() {
  result.innerHTML = '';
  const msgContainer = document.createElement('div');
  msgContainer.className = 'system-msg';
  result.appendChild(msgContainer);
  
  for (const msg of initMessages) {
    await typeWriter(msgContainer, msg + '\n', 30);
    await new Promise(r => setTimeout(r, 300));
  }
}

// Focus input and start initialization
input.focus();
initializeSystem();
