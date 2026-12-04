const db = require('../../config/mariadb');
const { getMode, setMode, sourceSnippets, labState } = require('../../config/lab-config');
const { resetDatabase } = require('../../database/reset');

exports.renderScoreboard = async (req, res) => {
  try {
    const [challenges] = await db.execute('SELECT * FROM lab_challenges ORDER BY id ASC');
    const solvedCount = challenges.filter((c) => Number(c.is_solved) === 1).length;
    const totalPoints = challenges
      .filter((c) => Number(c.is_solved) === 1)
      .reduce((acc, cur) => acc + Number(cur.points), 0);

    res.render('lab/scoreboard', {
      title: 'Scoreboard & Panduan Lab Keamanan - VulnMart',
      challenges,
      solvedCount,
      totalPoints,
      snippets: sourceSnippets,
      msg: req.query.msg || null,
      error: req.query.error || null
    });
  } catch (err) {
    res.status(500).render('shop/error', {
      title: 'Database MariaDB Belum Siap',
      message: `Pastikan service MariaDB aktif dan jalankan Reset Database. Detail: ${err.message}`
    });
  }
};

exports.submitFlag = async (req, res) => {
  const { flag = '' } = req.body;
  const trimmed = flag.trim();

  try {
    const [rows] = await db.execute('SELECT * FROM lab_challenges WHERE flag_code = ?', [trimmed]);
    if (!rows || rows.length === 0) {
      return res.redirect('/lab/scoreboard?error=Kode+FLAG+tidak+valid+atau+salah!');
    }

    const challenge = rows[0];
    await db.markChallengeSolved(challenge.slug);
    return res.redirect(
      `/lab/scoreboard?msg=${encodeURIComponent(`Selamat! Tantangan "${challenge.title}" berhasil diselesaikan (+${challenge.points} pts)!`)}`
    );
  } catch (err) {
    return res.redirect('/lab/scoreboard?error=' + encodeURIComponent(err.message));
  }
};

exports.switchMode = (req, res) => {
  const { mode } = req.body;
  const updated = setMode(mode);
  const referer = req.get('Referer') || '/lab/scoreboard';
  res.redirect(referer);
};

exports.getLogsApi = async (req, res) => {
  res.json({
    mode: getMode(),
    logs: labState.recentLogs
  });
};

exports.handleResetDb = async (req, res) => {
  try {
    await resetDatabase();
    labState.recentLogs = [];
    return res.redirect('/lab/scoreboard?msg=Database+MariaDB+berhasil+di-reset+ke+kondisi+awal!');
  } catch (err) {
    return res.redirect('/lab/scoreboard?error=' + encodeURIComponent('Gagal reset DB: ' + err.message));
  }
};
