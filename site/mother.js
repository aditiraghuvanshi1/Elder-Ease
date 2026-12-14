/* mother.js — Mother Watch: pregnancy profiles, readings, triage, appointments and tests. */
(function () {
    'use strict';
    if (typeof AUTH_OK === 'undefined' || !AUTH_OK) return;
    const $ = id => document.getElementById(id);
    const { L, iso, add, diff, date, risk, riskWord } = WM;
    const esc = escapeHTML, today = () => iso(new Date());
    const SYMS = ['headache', 'vision', 'swelling', 'movement'];
    const symName = k => ({ headache: L('headache', 'सिरदर्द'), vision: L('vision changes', 'दृष्टि में बदलाव'), swelling: L('swelling', 'सूजन'), movement: L('low baby movement', 'बच्चे की कम हलचल') }[k]);
    const blank = name => ({ name, edd: '', readings: [], appts: [], tests: {} });

    const data = WM.read('elderMotherWatch');
    data.profiles = data.profiles || { self: blank('') };
    let id = data.profiles[data.active] ? data.active : 'self';
    const P = () => data.profiles[id];
    const nameOf = k => k === 'self' ? L('Myself', 'मैं') : data.profiles[k].name;
    const save = () => { data.active = id; WM.write('elderMotherWatch', data); };

    const MILE = [[0, 'Start or continue folic acid and book the first antenatal visit.', 'फोलिक एसिड शुरू करें या जारी रखें और पहली जाँच तय करें।'], [8, 'First visit, blood tests and dating scan are usually done now.', 'पहली जाँच, खून की जाँच और डेटिंग स्कैन आमतौर पर अभी होते हैं।'], [13, 'Second trimester. Keep taking iron and folic acid as advised.', 'दूसरी तिमाही। सलाह के अनुसार आयरन और फोलिक एसिड लेती रहें।'], [18, 'The anomaly scan is usually done between 18 and 20 weeks.', 'एनोमली स्कैन आमतौर पर 18 से 20 सप्ताह में होता है।'], [24, 'Glucose testing is usually done between 24 and 28 weeks.', 'ग्लूकोज़ जाँच आमतौर पर 24 से 28 सप्ताह में होती है।'], [28, 'Third trimester. Count baby kicks daily. Fewer than 10 in 2 hours needs checking at once.', 'तीसरी तिमाही। रोज़ हलचल गिनें। 2 घंटे में 10 से कम हो तो तुरंत जाँच कराएँ।'], [34, 'Keep the hospital bag and papers ready.', 'अस्पताल का बैग और कागज़ तैयार रखें।'], [37, 'Full term is close. Plan who will take you to hospital.', 'पूर्ण अवधि निकट है। तय रखें कि अस्पताल कौन ले जाएगा।'], [40, 'Due date. Talk to your doctor if labour has not started.', 'प्रसव की तारीख। प्रसव पीड़ा शुरू न हो तो डॉक्टर से बात करें।']];
    const TESTS = [
        [12, 'First trimester', 'पहली तिमाही', [['hb1', 'Hemoglobin / CBC', 'हीमोग्लोबिन / CBC'], ['grp', 'Blood group and Rh factor', 'ब्लड ग्रुप और Rh'], ['uri1', 'Urine routine and culture', 'पेशाब जाँच और कल्चर'], ['sug1', 'Blood sugar', 'ब्लड शुगर'], ['inf', 'HIV, syphilis and Hepatitis B screening', 'HIV, सिफिलिस और हेपेटाइटिस B'], ['tsh', 'Thyroid (TSH)', 'थायरॉइड (TSH)'], ['us1', 'Dating ultrasound', 'डेटिंग अल्ट्रासाउंड']]],
        [27, 'Second trimester', 'दूसरी तिमाही', [['us2', 'Anomaly scan (18 to 20 weeks)', 'एनोमली स्कैन'], ['ogtt', 'Glucose tolerance test (24 to 28 weeks)', 'ग्लूकोज़ टॉलरेंस टेस्ट'], ['hb2', 'Repeat hemoglobin', 'हीमोग्लोबिन दोबारा'], ['td', 'Tetanus (Td) vaccine as advised', 'टिटनेस (Td) टीका'], ['pro', 'Urine protein check', 'पेशाब में प्रोटीन']]],
        [99, 'Third trimester', 'तीसरी तिमाही', [['us3', 'Growth scan', 'ग्रोथ स्कैन'], ['hb3', 'Repeat hemoglobin and urine test', 'हीमोग्लोबिन और पेशाब दोबारा'], ['gbs', 'Group B strep swab, if advised', 'ग्रुप B स्ट्रेप स्वैब'], ['nst', 'Baby movement or NST check', 'हलचल या NST जाँच'], ['plan', 'Delivery plan and hospital registration', 'प्रसव योजना और पंजीकरण']]]
    ];
    const weekNo = () => P().edd ? Math.floor(diff(today(), add(P().edd, -280)) / 7) : -1;

    function renderProfiles() {
        $('mw-profile').innerHTML = Object.keys(data.profiles).map(k => `<option value="${esc(k)}">${esc(nameOf(k))}</option>`).join('');
        $('mw-profile').value = id;
        $('mw-del').hidden = id === 'self';
    }
    function fillForm() {
        const r = P().readings.find(x => x.date === today()) || {};
        ['sys', 'dia', 'weight'].forEach(k => { $('mw-' + k).value = r[k] || ''; });
        SYMS.forEach(k => { $('mw-' + k).checked = !!r[k]; });
        $('mw-edd').value = P().edd;
        $('mw-lmp').value = P().edd ? add(P().edd, -280) : '';
    }
    function renderWeek() {
        const el = $('mw-week'), p = P();
        if (!p.edd) { el.innerHTML = `<p class="soft-tip">${L('Enter either date to see the current week.', 'सप्ताह देखने के लिए कोई एक तारीख डालें।')}</p>`; return; }
        const days = diff(today(), add(p.edd, -280));
        if (days < 0 || days > 308) { el.innerHTML = `<p class="health-alert">${L('That date does not fit a current pregnancy. Please check it.', 'यह तारीख वर्तमान गर्भावस्था से मेल नहीं खाती। जाँच लें।')}</p>`; return; }
        const w = Math.floor(days / 7), tri = w < 13 ? 1 : w < 28 ? 2 : 3, note = MILE.filter(m => w >= m[0]).pop();
        el.innerHTML = `<p class="wm-big">${L('Week', 'सप्ताह')} ${w} + ${days % 7}</p><p>${L('Trimester', 'तिमाही')} ${tri}. ${L('Due', 'प्रसव')}: ${esc(date(p.edd))}</p><progress max="280" value="${Math.min(days, 280)}"></progress><p class="soft-tip">${L(note[1], note[2])}</p>`;
    }
    function renderRisk() {
        const r = P().readings[P().readings.length - 1], k = risk(r), el = $('mw-risk');
        el.className = 'wm-status is-' + k;
        const action = {
            none: L('Save a blood pressure reading to see the status.', 'स्थिति देखने के लिए रक्तचाप की रीडिंग सहेजें।'),
            green: L('No warning sign in this reading. Keep up routine antenatal check-ups. If you feel unwell, call your doctor anyway.', 'इस रीडिंग में कोई चेतावनी संकेत नहीं। नियमित जाँच जारी रखें। तबीयत ठीक न लगे तो डॉक्टर को फ़ोन करें।'),
            amber: L('Rest, re-check blood pressure, and see your doctor within 24 to 48 hours.', 'आराम करें, रक्तचाप दोबारा नापें और 24 से 48 घंटे में डॉक्टर को दिखाएँ।'),
            red: L('Go to the nearest hospital or call 108 now. Do not wait.', 'अभी नज़दीकी अस्पताल जाएँ या 108 पर कॉल करें। देर न करें।')
        }[k];
        el.innerHTML = (r ? `<p><strong>${riskWord(k)}</strong> · BP ${r.sys}/${r.dia} · ${esc(date(r.date))}</p>` : '') + `<p>${action}</p>`;
    }
    function chart(series, limits) {
        if (!series[0].length) return `<p class="muted">${L('No readings yet.', 'अभी कोई रीडिंग नहीं।')}</p>`;
        const all = series.flat().concat(limits), lo = Math.min(...all) - 5, hiV = Math.max(...all) + 5, n = series[0].length;
        const x = i => 30 + (n === 1 ? 135 : i * 270 / (n - 1)), y = v => 110 - (v - lo) * 100 / (hiV - lo);
        const cls = ['wm-l1', 'wm-l2'];
        return `<svg class="wm-chart" viewBox="0 0 310 120" role="img" aria-label="Trend">` +
            limits.map(v => `<line class="wm-limit" x1="30" x2="300" y1="${y(v)}" y2="${y(v)}"/><text x="2" y="${y(v) + 3}">${v}</text>`).join('') +
            series.map((s, j) => `<polyline class="${cls[j]}" points="${s.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>` + s.map((v, i) => `<circle class="${cls[j]}" cx="${x(i)}" cy="${y(v)}" r="2.5"><title>${v}</title></circle>`).join('')).join('') + '</svg>';
    }
    function renderHistory() {
        const rd = P().readings;
        $('mw-history').innerHTML = rd.length ? `<table class="wm-table"><thead><tr><th>${L('Date', 'तारीख')}</th><th>BP</th><th>kg</th><th>${L('Symptoms', 'लक्षण')}</th><th>${L('Status', 'स्थिति')}</th><th></th></tr></thead><tbody>` +
            rd.slice().reverse().map(r => `<tr><td>${esc(date(r.date))}</td><td>${r.sys}/${r.dia}</td><td>${r.weight || '—'}</td><td>${SYMS.filter(k => r[k]).map(symName).join(', ') || '—'}</td><td>${riskWord(risk(r))}</td><td><button type="button" class="btn btn-secondary btn-sm" data-read="${r.date}">${L('Delete', 'हटाएँ')}</button></td></tr>`).join('') + '</tbody></table>'
            : `<p class="muted">${L('No readings yet.', 'अभी कोई रीडिंग नहीं।')}</p>`;
        $('mw-bp').innerHTML = chart([rd.map(r => r.sys), rd.map(r => r.dia)], rd.length ? [140, 90] : []);
        $('mw-wt').innerHTML = chart([rd.filter(r => r.weight).map(r => r.weight)], []);
    }
    function renderAppts() {
        const list = P().appts.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
        $('ap-list').innerHTML = list.map(a => `<div class="wm-item"><label><input type="checkbox" data-done="${a.id}" ${a.done ? 'checked' : ''}> <strong>${esc(a.type)}</strong></label><p>${esc(date(a.date))}${a.time ? ' · ' + esc(a.time) : ''}${a.place ? ' · ' + esc(a.place) : ''}</p><textarea rows="2" maxlength="300" data-note="${a.id}" placeholder="${L('Notes from the visit', 'मुलाकात के नोट्स')}">${esc(a.notes || '')}</textarea><div class="btn-row"><button type="button" class="btn btn-secondary btn-sm" data-ics="${a.id}">${L('Add to calendar', 'कैलेंडर में जोड़ें')}</button><button type="button" class="btn btn-secondary btn-sm" data-rm="${a.id}">${L('Delete', 'हटाएँ')}</button></div></div>`).join('') || `<p class="muted">${L('No appointments yet.', 'अभी कोई मुलाकात नहीं।')}</p>`;
        const soon = list.filter(a => !a.done && diff(a.date, today()) >= 0 && diff(a.date, today()) <= 2);
        $('mw-alerts').innerHTML = soon.map(a => `<p class="health-alert">${esc(nameOf(id))}: ${esc(a.type)}, ${esc(date(a.date))}${a.time ? ' ' + esc(a.time) : ''}</p>`).join('');
    }
    function renderTests() {
        const p = P(), w = weekNo(), now = w < 0 || w > 44 ? -1 : TESTS.findIndex(g => w <= g[0]);
        const all = TESTS.flatMap(g => g[3]);
        $('mw-progress').textContent = `${all.filter(t => p.tests[t[0]]).length} / ${all.length} ${L('done', 'पूर्ण')}`;
        $('mw-tests').innerHTML = TESTS.map((g, i) => `<details ${i === Math.max(now, 0) ? 'open' : ''}><summary>${L(g[1], g[2])}</summary>${g[3].map(t => `<label class="wm-test"><input type="checkbox" data-test="${t[0]}" ${p.tests[t[0]] ? 'checked' : ''}> ${L(t[1], t[2])}</label>`).join('')}</details>`).join('');
    }
    function all() { WM.translate(); renderProfiles(); renderWeek(); renderRisk(); renderHistory(); renderAppts(); renderTests(); }
    const open = () => { fillForm(); all(); };

    $('mw-profile').addEventListener('change', e => { id = e.target.value; save(); open(); });
    $('mw-add').addEventListener('click', () => {
        const name = $('mw-newname').value.trim();
        if (!name) { toast(L('Type a name first.', 'पहले नाम लिखें।')); return; }
        id = 'p' + Date.now(); data.profiles[id] = blank(name); $('mw-newname').value = ''; save(); open();
    });
    $('mw-del').addEventListener('click', () => {
        if (id === 'self' || !confirm(L(`Delete ${P().name} and all their readings?`, `${P().name} और उनकी सभी रीडिंग हटाएँ?`))) return;
        delete data.profiles[id]; id = 'self'; save(); open();
    });
    const setEdd = v => { P().edd = v; save(); $('mw-edd').value = v; $('mw-lmp').value = v ? add(v, -280) : ''; renderWeek(); renderTests(); };
    $('mw-edd').addEventListener('change', e => setEdd(e.target.value));
    $('mw-lmp').addEventListener('change', e => setEdd(e.target.value ? add(e.target.value, 280) : ''));
    $('mw-save').addEventListener('click', () => {
        const sys = parseInt($('mw-sys').value, 10), dia = parseInt($('mw-dia').value, 10);
        if (!(sys >= 60 && sys <= 260 && dia >= 30 && dia <= 160 && dia < sys)) { toast(L('Enter a realistic blood pressure first.', 'पहले सही रक्तचाप डालें।')); return; }
        const r = { date: today(), sys, dia, weight: parseFloat($('mw-weight').value) || '' };
        SYMS.forEach(k => { r[k] = $('mw-' + k).checked; });
        P().readings = P().readings.filter(x => x.date !== r.date).concat(r);
        save(); renderRisk(); renderHistory(); toast(L('Reading saved.', 'रीडिंग सहेजी गई।'));
    });
    $('mw-history').addEventListener('click', e => { const d = e.target.dataset.read; if (!d) return; P().readings = P().readings.filter(r => r.date !== d); save(); open(); });
    $('ap-add').addEventListener('click', () => {
        const d = $('ap-date').value;
        if (!d) { toast(L('Pick a date.', 'तारीख चुनें।')); return; }
        P().appts.push({ id: Date.now(), date: d, time: $('ap-time').value, type: $('ap-type').value.trim() || 'ANC check-up', place: $('ap-place').value.trim(), notes: '', done: false });
        ['ap-date', 'ap-time', 'ap-type', 'ap-place'].forEach(i => { $(i).value = ''; });
        save(); renderAppts();
    });
    $('ap-suggest').addEventListener('click', () => {
        const p = P();
        if (!p.edd) { toast(L('Enter the due date first.', 'पहले प्रसव तिथि डालें।')); return; }
        [12, 20, 26, 30, 34, 36, 38, 40].forEach(w => {
            const d = add(p.edd, w * 7 - 280), type = `ANC contact (week ${w})`;
            if (d >= today() && !p.appts.some(a => a.type === type)) p.appts.push({ id: Date.now() + w, date: d, time: '', type, place: '', notes: '', done: false });
        });
        save(); renderAppts();
    });
    function calendar(a) {
        const clean = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' ');
        const d = a.date.replace(/-/g, ''), when = a.time ? `DTSTART:${d}T${a.time.replace(':', '')}00` : `DTSTART;VALUE=DATE:${d}`;
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ElderEase//EN', 'BEGIN:VEVENT', `UID:${a.id}@elderease`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`, when, `SUMMARY:${clean(a.type)}`, `LOCATION:${clean(a.place)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        link.download = 'appointment.ics'; link.click(); URL.revokeObjectURL(link.href);
    }
    $('ap-list').addEventListener('click', e => {
        const d = e.target.dataset, p = P();
        if (d.ics) calendar(p.appts.find(a => a.id === +d.ics));
        if (d.rm) { p.appts = p.appts.filter(a => a.id !== +d.rm); save(); renderAppts(); }
    });
    $('ap-list').addEventListener('change', e => { const d = e.target.dataset; if (d.done) { P().appts.find(a => a.id === +d.done).done = e.target.checked; save(); renderAppts(); } });
    $('ap-list').addEventListener('input', e => { const d = e.target.dataset; if (d.note) { P().appts.find(a => a.id === +d.note).notes = e.target.value; save(); } });
    $('mw-tests').addEventListener('change', e => { const k = e.target.dataset.test; if (!k) return; if (e.target.checked) P().tests[k] = today(); else delete P().tests[k]; save(); renderTests(); });
    window.addEventListener('langchange', all);
    I18N.apply(); open();
})();
