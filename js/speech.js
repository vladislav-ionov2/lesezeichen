/* Dogear · speech.js — pronunciation: device voices or Claude voice */
import { $, h } from './util.js?v=28';
import { S, t } from './strings.js?v=28';
import { saveSettings, toast } from './ui.js?v=28';
import { bump } from './achievements.js?v=28';

/* ============ speech ============ */
let TTS;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isLinux = /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);
const vScore = v => (/premium|enhanced|natural|neural|online|siri|google|verbessert|erweitert|улучш|покращ/i.test(v.name) ? 10 : 0) - (/espeak|mbrola|festival|pico/i.test(v.name + v.voiceURI) ? 10 : 0) + (v.localService ? 0 : 1);
function deVoices() { try { return speechSynthesis.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)).sort((a, b) => vScore(b) - vScore(a) || (/GB/i.test(b.lang) - /GB/i.test(a.lang))); } catch { return []; } }
function pickVoice() {
  if (S.voice === 'claude') return 'claude';
  const vs = deVoices();
  if (S.voice) { const v = vs.find(x => x.voiceURI === S.voice); if (v) return v; }
  if (vs[0] && vScore(vs[0]) > 0) return vs[0];
  if (isLinux) return 'claude';
  return vs[0] || null;          // null: let the device pick its own English voice (iPhone often lists none at first)
}
const hasSS = () => { try { return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function'; } catch { return false; } };
function speakBrowser(text, v) {
  const ss = speechSynthesis;
  if (ss.speaking || ss.pending) ss.cancel();   // cancelling when idle makes iOS Safari drop the next phrase
  const u = new SpeechSynthesisUtterance(text);
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
  u.rate = .92;
  ss.resume();
  ss.speak(u);
}
async function speak(text, quiet) {
  if (!quiet) bump('tts');
  const v = pickVoice();
  if (v !== 'claude' && hasSS()) { try { speakBrowser(text, v); return; } catch {} }
  if (TTS === undefined) TTS = window.claude?.use ? await claude.use('tts') : null;
  if (TTS) { TTS.speak(text, { language: 'en' }).catch(() => { if (hasSS()) speakBrowser(text, deVoices()[0] || null); }); return; }
  if (hasSS()) speakBrowser(text, deVoices()[0] || null); else toast(t('noVoice'));
}
function renderVoices() {
  const sel = $('#voiceSel'); const vs = deVoices();
  sel.replaceChildren(h('option', { value: '', text: t('vAuto') }), h('option', { value: 'claude', text: t('vClaude') }),
    ...vs.map(v => h('option', { value: v.voiceURI, text: `${v.name} (${v.lang})` })));
  sel.value = S.voice && (S.voice === 'claude' || vs.some(v => v.voiceURI === S.voice)) ? S.voice : '';
  $('#voiceTip').textContent = isIOS ? t('tipIos') : isLinux ? t('tipLinux') : t('tipOther');
}
const icoSpeak = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'; return s; };
const speakBtn = text => h('button', { class: 'ico', type: 'button', 'aria-label': t('listen'), title: t('listen'), onclick: e => { e.stopPropagation(); speak(typeof text === 'function' ? text() : text); } }, icoSpeak());

export function init() {
try { speechSynthesis.addEventListener('voiceschanged', renderVoices); speechSynthesis.getVoices(); } catch {}
$('#voiceSel').addEventListener('change', e => { S.voice = e.target.value; saveSettings(); });
$('#voiceTest').addEventListener('click', () => speak('Good morning! How are you today?'));
}

export { TTS, isIOS, isLinux, vScore, deVoices, pickVoice, hasSS, speakBrowser, speak, renderVoices, icoSpeak, speakBtn };
