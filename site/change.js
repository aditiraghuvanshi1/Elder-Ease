/* change.js — Change Companion: perimenopause / menopause tracker and screenings. */
(function () {
    'use strict';
    if (typeof AUTH_OK === 'undefined' || !AUTH_OK) return;
    const $ = id => document.getElementById(id);
    const { L, iso, date } = WM;
    const esc = escapeHTML, today = () => iso(new Date());
    const SC = ['mammogram', 'pap', 'dexa'];
    const data = WM.read('elderChangeLog');
    data.days = data.days || {}; data.screen = data.screen || {};
    let flashes = (data.days[today()] || {}).flashes || 0;
    const save = () => WM.write('elderChangeLog', data);
    const label = (id, v) => { const o = $(id).querySelector(`option[value="${v}"]`); return o ? o.textContent : '—'; };

    function insight() {
        const sweats = $('cc-sweats').value, fog = $('cc-fog').value, cycle = $('cc-cycle').value, out = [];
        if (flashes > 3) out.push(L(`Frequent hot flashes (${flashes} today).`, `बार-बार हॉट फ्लैश (आज ${flashes})।`));
        if (sweats === 'severe') out.push(L('Severe night sweats are disturbing your sleep.', 'तेज़ रात का पसीना नींद में बाधा डाल रहा है।'));
        if (fog === 'high') out.push(L('Noticeable brain fog.', 'ब्रेन फॉग काफ़ी है।'));
        if (cycle === 'skipped' || cycle === 'no-period') out.push(L('Irregular periods fit the perimenopause transition.', 'अनियमित पीरियड पेरिमेनोपॉज़ के बदलाव से मेल खाते हैं।'));
        if (cycle === 'menopause') out.push(L('12 months without a period usually means menopause. Any bleeding after this should be checked by a doctor soon.', '12 महीने पीरियड न आना आमतौर पर मेनोपॉज़ होता है। इसके बाद रक्तस्राव हो तो जल्द डॉक्टर को दिखाएँ।'));
        const text = out.length ? out.join(' ') + ' ' + L('Drink enough water, keep your sleeping room cool, and ask a doctor about treatment options.', 'पर्याप्त पानी पिएँ, सोने का कमरा ठंडा रखें और इलाज के विकल्पों पर डॉक्टर से बात करें।')
            : L('No strong pattern in today’s entry. Keep logging daily.', 'आज की प्रविष्टि में कोई खास पैटर्न नहीं। रोज़ दर्ज करते रहें।');
        $('cc-insight').innerHTML = `<p>${esc(text)}</p><p class="soft-tip">${L('Ask your doctor about calcium and vitamin D.', 'कैल्शियम और विटामिन D के बारे में डॉक्टर से पूछें।')}</p>`;
    }
    function history() {
        const keys = Object.keys(data.days).sort().reverse().slice(0, 14);
        $('cc-history').innerHTML = keys.length ? `<table class="wm-table"><thead><tr><th>${L('Date', 'तारीख')}</th><th>${L('Hot flashes', 'हॉट फ्लैश')}</th><th>${L('Night sweats', 'रात का पसीना')}</th><th>${L('Brain fog', 'ब्रेन फॉग')}</th><th>${L('Periods', 'पीरियड')}</th></tr></thead><tbody>` +
            keys.map(k => { const d = data.days[k]; return `<tr><td>${esc(date(k))}</td><td>${Number(d.flashes) || 0}</td><td>${esc(label('cc-sweats', d.sweats))}</td><td>${esc(label('cc-fog', d.fog))}</td><td>${esc(label('cc-cycle', d.cycle))}</td></tr>`; }).join('') + '</tbody></table>'
            : `<p class="muted">${L('No logs yet.', 'अभी कोई लॉग नहीं।')}</p>`;
    }
    const progress = () => { $('cc-progress').textContent = `${SC.filter(k => data.screen[k]).length} / 3 ${L('done', 'पूर्ण')}`; };
    function all() { WM.translate(); $('cc-count').textContent = flashes; insight(); history(); progress(); }

    const count = n => { flashes = Math.max(0, Math.min(99, flashes + n)); $('cc-count').textContent = flashes; insight(); };
    $('cc-minus').addEventListener('click', () => count(-1));
    $('cc-plus').addEventListener('click', () => count(1));
    ['cc-sweats', 'cc-fog', 'cc-cycle'].forEach(i => $(i).addEventListener('change', insight));
    $('cc-save').addEventListener('click', () => {
        data.days[today()] = { flashes, sweats: $('cc-sweats').value, fog: $('cc-fog').value, cycle: $('cc-cycle').value };
        save(); history(); toast(L('Saved. It now appears in your Doctor Summary.', 'सहेज लिया। अब यह डॉक्टर सारांश में दिखेगा।'));
    });
    SC.forEach(k => { $('sc-' + k).checked = !!data.screen[k]; $('sc-' + k).addEventListener('change', e => { data.screen[k] = e.target.checked; save(); progress(); }); });
    const last = data.days[today()] || data.days[Object.keys(data.days).sort().pop()];
    if (last) { $('cc-sweats').value = last.sweats; $('cc-fog').value = last.fog; $('cc-cycle').value = last.cycle; }
    window.addEventListener('langchange', all);
    I18N.apply(); all();
})();
