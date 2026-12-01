require('./env'); // يقرأ .env
const fs = require('fs');
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require('discord.js');

const SITE = process.env.SITE_URL || 'https://ahmadds.qzz.io';
const num = (v, d) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : d; };
const TZ = process.env.TZ_OFFSET && Number.isFinite(+process.env.TZ_OFFSET) ? +process.env.TZ_OFFSET : 3; // الرياض
const MORNING_HOUR = Math.min(11, Math.max(0, num(process.env.MORNING_HOUR, 6)));
const EVENING_HOUR = Math.min(23, Math.max(12, num(process.env.EVENING_HOUR, 17)));
const EPH = MessageFlags.Ephemeral;

/* النصوص: t = الذكر، r = العدد، s = المصدر. عدّلها بحرّية */
const COMMON = [
  { t: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', r: '3 مرات', s: 'رواه أبو داود والترمذي' },
  { t: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا', r: '3 مرات', s: 'رواه أبو داود وأحمد' },
  { t: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ', r: '3 مرات', s: 'رواه أبو داود' },
  { t: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', r: '100 مرة', s: 'متفق عليه' },
  { t: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', r: 'مائة مرة في اليوم', s: 'متفق عليه' },
  { t: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', r: 'كثيراً', s: 'رواه البخاري' },
];
const MORNING = [
  { t: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', r: 'مرة', s: 'جزء من دعاء رواه مسلم' },
  { t: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', r: 'مرة', s: 'رواه الترمذي' },
  ...COMMON,
];
const EVENING = [
  { t: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', r: 'مرة', s: 'جزء من دعاء رواه مسلم' },
  { t: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ', r: 'مرة', s: 'رواه الترمذي' },
  ...COMMON,
];
const KINDS = { morning: { title: '☀️ أذكار الصباح', list: MORNING, color: 0xf1c40f }, evening: { title: '🌙 أذكار المساء', list: EVENING, color: 0x5865f2 } };

const nowLocal = () => new Date(Date.now() + TZ * 3600e3);
const dayKey = t => t.toISOString().slice(0, 10);
const kindNow = t => (t || nowLocal()).getUTCHours() < 12 ? 'morning' : 'evening';
const azkarEmbed = kind => { const k = KINDS[kind]; return new EmbedBuilder().setColor(k.color).setTitle(k.title).setDescription(k.list.map((z, n) => `**${n + 1}.** ${z.t}\n> ${z.r} • ${z.s}`).join('\n\n')).setFooter({ text: 'تقبّل الله منا ومنكم' }); };

/* db[guildId] = { channel, last: { morning: 'YYYY-MM-DD', evening: 'YYYY-MM-DD' } } */
const FILE = 'azkar.json';
let db = {};
try { if (fs.existsSync(FILE)) db = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { console.error('تعذّرت قراءة', FILE, e.message); }
const flush = () => { try { fs.writeFileSync(FILE + '.tmp', JSON.stringify(db)); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { console.error('save failed:', e.message); } };
let timer = null;
const save = () => { if (!timer) timer = setTimeout(() => { timer = null; flush(); }, 2000).unref(); };
process.on('exit', () => { if (timer) flush(); });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(0));

const commands = [
  new SlashCommandBuilder().setName('azkar').setDescription('أذكار الصباح والمساء')
    .addStringOption(o => o.setName('time').setDescription('الوقت (افتراضياً حسب الساعة الحالية)').addChoices({ name: 'الصباح', value: 'morning' }, { name: 'المساء', value: 'evening' })),
  new SlashCommandBuilder().setName('azkar-setup').setDescription('فعّل النشر التلقائي للأذكار بروم (بدون روم = إيقاف)').setDMPermission(false)
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('الروم').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)),
  new SlashCommandBuilder().setName('about').setDescription('معلومات عن البوت'),
];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

async function onCommand(i) {
  if (i.commandName === 'about') return i.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('🕌 Azkar Bot v1.0.0').setDescription(`بوت مفتوح المصدر من **LNMX**.\nالمزيد من بوتات ديسكورد والأكواد الجاهزة: ${SITE}`)] });
  if (i.commandName === 'azkar') return i.reply({ embeds: [azkarEmbed(i.options.getString('time') || kindNow())] });
  if (i.commandName === 'azkar-setup') {
    if (!i.guild) return;
    const ch = i.options.getChannel('channel');
    const g = (db[i.guildId] ||= { channel: null, last: {} }); g.channel = ch ? ch.id : null; save();
    return i.reply({ content: ch ? `🕌 تم. أذكار الصباح الساعة ${MORNING_HOUR}:00 والمساء الساعة ${EVENING_HOUR}:00 (UTC${TZ >= 0 ? '+' : ''}${TZ}) في ${ch}` : '⏹️ تم إيقاف النشر التلقائي.', flags: EPH, allowedMentions: { parse: [] } });
  }
}

async function tick() {
  const t = nowLocal(), today = dayKey(t), h = t.getUTCHours();
  const due = h >= EVENING_HOUR ? 'evening' : (h >= MORNING_HOUR && h < 12) ? 'morning' : null; // ما ننشر الصباح بعد الظهر لو كان البوت مطفي
  if (!due) return;
  for (const [gid, g] of Object.entries(db)) {
    if (!g.channel || g.last[due] === today) continue;
    g.last[due] = today; save();
    try {
      const guild = await client.guilds.fetch(gid), ch = await guild.channels.fetch(g.channel);
      if (ch && ch.isTextBased()) await ch.send({ embeds: [azkarEmbed(due)] });
    } catch (e) { console.error('تعذّر نشر الأذكار في', gid, e.message); }
  }
}

client.on('interactionCreate', i => { if (i.isChatInputCommand()) onCommand(i).catch(e => { console.error(e); if (!i.replied && !i.deferred) i.reply({ content: 'صار خطأ، جرّب مرة ثانية.', flags: EPH }).catch(() => {}); }); });
client.on('guildDelete', g => { delete db[g.id]; save(); });
client.once('ready', async () => {
  await new REST().setToken(process.env.DISCORD_TOKEN).put(Routes.applicationCommands(client.user.id), { body: commands.map(c => c.toJSON()) });
  console.log(`Ready: ${client.user.tag} — more bots & code: ${SITE}`);
  tick(); setInterval(tick, 60e3).unref();
});

module.exports = { MORNING, EVENING, azkarEmbed, kindNow, tick, onCommand, client, _db: () => db };
if (require.main === module) {
  if (!process.env.DISCORD_TOKEN) throw new Error('ضع DISCORD_TOKEN في ملف .env');
  client.login(process.env.DISCORD_TOKEN);
}
