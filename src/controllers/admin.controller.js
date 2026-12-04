const { exec, execFile } = require('child_process');
const db = require('../../config/mariadb');
const { getMode, pushAuditLog } = require('../../config/lab-config');

exports.renderDashboard = async (req, res) => {
  const [users] = await db.execute('SELECT id, username, email, role, wallet_balance, created_at FROM users ORDER BY id ASC');
  const [products] = await db.execute('SELECT * FROM products ORDER BY id ASC');

  res.render('admin/dashboard', {
    title: 'Panel Administrator & Diagnostik Gudang - VulnMart',
    users,
    products,
    pingOutput: null,
    pingHost: '127.0.0.1'
  });
};

exports.networkPing = async (req, res) => {
  const { host = '127.0.0.1' } = req.body;
  const mode = getMode();

  const [users] = await db.execute('SELECT id, username, email, role, wallet_balance, created_at FROM users ORDER BY id ASC');
  const [products] = await db.execute('SELECT * FROM products ORDER BY id ASC');

  // Guardrail Keamanan Lab: Cegah perintah penghapusan file di komputer host
  if (/\b(rm|del|rmdir|format|shutdown|rd|mkfs)\b/i.test(host)) {
    return res.render('admin/dashboard', {
      title: 'Panel Administrator & Diagnostik Gudang - VulnMart',
      users,
      products,
      pingHost: host,
      pingOutput: '[SAFETY GUARDRAIL]: Perintah destruktif (del/rm/format) diblokir demi keamanan komputer host Anda.'
    });
  }

  if (mode === 'vulnerable') {
    // ❌ VULNERABLE: OS Command Injection melalui child_process.exec()
    const cmd = process.platform === 'win32' ? `ping -n 1 ${host}` : `ping -c 1 ${host}`;
    pushAuditLog({
      method: 'CMD-EXEC',
      endpoint: '/api/admin/network-ping',
      payload: { host },
      sql: `[OS SHELL]: ${cmd}`
    });

    const isInjected = /[&|;`]/.test(host);
    if (isInjected) {
      await db.markChallengeSolved('cmd-injection');
    }

    exec(cmd, { timeout: 4000 }, (err, stdout, stderr) => {
      const flagBanner = isInjected
        ? '\n\n[EXPLOIT DETECTED] Selamat! Flag Command Injection: FLAG{os_c0mmand_1njection_r00t}\n'
        : '';
      return res.render('admin/dashboard', {
        title: 'Panel Administrator & Diagnostik Gudang - VulnMart',
        users,
        products,
        pingHost: host,
        pingOutput: `${stdout || ''}${stderr || ''}${err && !stdout ? err.message : ''}${flagBanner}`
      });
    });
  } else {
    // ✅ PATCHED: Validasi regex hostname/IP ketat + execFile tanpa shell
    if (!/^[a-zA-Z0-9.-]+$/.test(host)) {
      return res.render('admin/dashboard', {
        title: 'Panel Administrator & Diagnostik Gudang - VulnMart',
        users,
        products,
        pingHost: host,
        pingOutput: '[PATCHED]: Input ditolak! Hostname hanya boleh berisi karakter alfanumerik, titik, dan tanda hubung.'
      });
    }

    const args = process.platform === 'win32' ? ['-n', '1', host] : ['-c', '1', host];
    execFile('ping', args, { timeout: 4000 }, (err, stdout, stderr) => {
      return res.render('admin/dashboard', {
        title: 'Panel Administrator & Diagnostik Gudang - VulnMart',
        users,
        products,
        pingHost: host,
        pingOutput: stdout || stderr || (err ? err.message : '')
      });
    });
  }
};
