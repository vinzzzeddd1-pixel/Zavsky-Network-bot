import fs from 'fs'
import os from 'os'
import path from 'path'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { downloadMediaMessage } from 'baileys'
import { cmds, menu } from './commands.js'
import { db } from './db.js'
const run = promisify(execFile)
const rand = n => Math.floor(Math.random() * n)
async function efek(c, filter) {
  const q = c.ctx?.quotedMessage, msg = q ? { key: c.m.key, message: q } : c.m
  const part = msg.message?.audioMessage || msg.message?.videoMessage
  if (!part) throw Error('Balas audio atau video')
  if (Number(part.fileLength) > 20e6) throw Error('Maksimal 20 MB')
  const i = path.join(os.tmpdir(), 'x' + Date.now() + rand(1e6)), o = i + '.mp3'
  try {
    fs.writeFileSync(i, await downloadMediaMessage(msg, 'buffer', {}))
    await run('ffmpeg', ['-y', '-i', i, '-vn', '-af', filter, o], { timeout: 120000 })
    await c.sock.sendMessage(c.jid, { audio: fs.readFileSync(o), mimetype: 'audio/mpeg' })
  } finally { fs.rmSync(i, { force: true }); fs.rmSync(o, { force: true }) }
}
const free = { blown: 'acrusher=.1:1:64:0:log', fat: 'asetrate=44100*0.85,aresample=44100', tupai: 'asetrate=44100*1.6,aresample=44100', smooth: 'lowpass=f=6000', highpass: 'highpass=f=800', lowpass: 'lowpass=f=800' }
const vip = { earrape: 'volume=8', reverb: 'aecho=0.8:0.88:60:0.4', chorus: 'chorus=0.5:0.9:50:0.4:0.25:2', flanger: 'flanger', distortion: 'acrusher=.3:1:8:0:log', underwater: 'lowpass=f=300', robot: "afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75", pitch: 'asetrate=44100*1.2,aresample=44100,atempo=0.83' }
menu.audio.push(...Object.keys(free))
menu.vip = Object.keys(vip)
for (const [n, f] of Object.entries(free)) cmds[n] = { fn: c => efek(c, f) }
for (const [n, f] of Object.entries(vip)) cmds[n] = { fn: c => {
  if (!c.m.key.fromMe && !db.premium.includes(c.sender)) throw Error('Khusus VIP. Hubungi owner (.owner)')
  return efek(c, f)
} }
for (const n of 'cekjago cekwibu cekkeren cekbaik cekalim ceknolep cekbaper cekkhodam'.split(' ')) { menu.fun.push(n); cmds[n] = { fn: c => c.reply(`${n.slice(3)}: ${rand(101)}%`) } }
for (const n of ['benarkah', 'bisakah']) { menu.fun.push(n); cmds[n] = { fn: c => { c.need(); return c.reply(['Iya', 'Tidak', 'Mungkin'][rand(3)]) } } }
