/* womens-common.js — shared helpers for Mother Watch and Change Companion (loaded after app.js). */
const WM = (() => {
    const hi = () => I18N.lang().code === 'hi';
    const L = (en, h) => hi() ? h : en;                 // these pages have English and Hindi text
    const read = base => { try { const v = JSON.parse(localStorage.getItem(userKey(base))); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
    const write = (base, v) => localStorage.setItem(userKey(base), JSON.stringify(v));
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const parse = s => new Date(s + 'T12:00:00');
    const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
    const diff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
    const date = s => parse(s).toLocaleDateString(I18N.lang().speech, { day: 'numeric', month: 'short', year: 'numeric' });
    function translate() {
        document.querySelectorAll('[data-en]').forEach(el => { el.textContent = L(el.dataset.en, el.dataset.hi); });
        document.querySelectorAll('[data-en-ph]').forEach(el => { el.placeholder = L(el.dataset.enPh, el.dataset.hiPh); });
    }
    function risk(r) {
        if (!r) return 'none';
        if (r.sys >= 140 || r.dia >= 90 || (r.sys >= 130 && (r.headache || r.vision)) || r.movement) return 'red';
        if (r.swelling || r.headache || r.vision || r.sys >= 130 || r.dia >= 85 || r.sys < 90 || r.dia < 60) return 'amber';
        return 'green';
    }
    const riskWord = k => ({ red: L('Urgent', 'तुरंत'), amber: L('Caution', 'सावधानी'), green: L('Normal', 'सामान्य') }[k]);
    const WORD = { none: ['none', 'कोई नहीं'], mild: ['mild', 'हल्का'], severe: ['severe', 'तेज़'], low: ['low', 'कम'], moderate: ['moderate', 'मध्यम'], high: ['high', 'अधिक'], regular: ['regular', 'नियमित'], skipped: ['skipped 1 to 2', '1 से 2 छूटे'], 'no-period': ['none for 6+ months', '6+ महीने से नहीं'], menopause: ['none for 12+ months', '12+ महीने से नहीं'] };
    const word = v => WORD[v] ? L(...WORD[v]) : '—';
    /* section added to the Doctor Summary page, only when something was logged in the chosen period */
    function summary(keys, sec, kv, esc) {
        let out = '';
        const own = ((read('elderMotherWatch').profiles || {}).self) || null;
        const rd = own ? own.readings.filter(r => r.date >= keys[0]) : [];
        if (rd.length) out += sec('Mother Watch', kv(rd.slice(-10).map(r => [date(r.date), esc(`BP ${r.sys}/${r.dia}${r.weight ? ` · ${r.weight} kg` : ''} · ${riskWord(risk(r))}`)])));
        const days = read('elderChangeLog').days || {};
        const k = keys.filter(x => days[x]);
        if (k.length) out += sec(L('Change Companion', 'परिवर्तन संगिनी'), kv(k.slice(-14).map(x => { const d = days[x]; return [date(x), esc(`${L('Hot flashes', 'हॉट फ्लैश')}: ${d.flashes} · ${L('Night sweats', 'रात का पसीना')}: ${word(d.sweats)} · ${L('Brain fog', 'ब्रेन फॉग')}: ${word(d.fog)} · ${L('Periods', 'पीरियड')}: ${word(d.cycle)}`)]; })));
        return out;
    }
    return { L, read, write, iso, parse, add, diff, date, translate, risk, riskWord, summary };
})();
