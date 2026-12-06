// Diagnostics from the iPhone and Android apps for the contact form.
//
// The app opens the form with its diagnostics report in the URL fragment:
// /support/contact?v=2.2&d=...#diag=<gzip, base64url>. Browsers never send the
// fragment to a server, so the report reaches no one until the person sends
// the form. This script reads it, wipes it from the address bar and history,
// shows the person what it holds, and hands it to the form's submit handler
// through window.SnoreDiag, only while the box stays ticked.
(function () {
    'use strict';

    var MAX_TEXT_BYTES = 1000000; // matches the app's DiagnosticsBundle.MAX_TEXT_BYTES

    var STRINGS = {
        en: { label: 'Diagnostics', from: 'from the app', attach: 'Attach diagnostics ({size})', view: 'View what’s included', hint: 'Your phone model, app settings, recent recording interruptions and the app’s event log. For recent nights, sleep totals and episode counts. No recordings, notes or names.', close: 'Close' },
        ar: { label: 'بيانات التشخيص', from: 'من التطبيق', attach: 'إرفاق بيانات التشخيص ({size})', view: 'عرض المحتوى', hint: 'طراز هاتفك وإعدادات التطبيق وانقطاعات التسجيل الأخيرة وسجل أحداث التطبيق. وعن الليالي الأخيرة، إجمالي النوم وعدد النوبات. لا تسجيلات ولا ملاحظات ولا أسماء.', close: 'إغلاق' },
        da: { label: 'Diagnostik', from: 'fra appen', attach: 'Vedhæft diagnostik ({size})', view: 'Se indholdet', hint: 'Din telefonmodel, appens indstillinger, nylige afbrydelser af optagelsen og appens hændelseslog. For de seneste nætter: samlet søvn og antal episoder. Ingen optagelser, noter eller navne.', close: 'Luk' },
        de: { label: 'Diagnosedaten', from: 'aus der App', attach: 'Diagnosedaten anhängen ({size})', view: 'Inhalt ansehen', hint: 'Dein Handymodell, die App-Einstellungen, letzte Aufnahmeunterbrechungen und das Ereignisprotokoll der App. Für die letzten Nächte: Schlafdauer und Anzahl der Episoden. Keine Aufnahmen, Notizen oder Namen.', close: 'Schließen' },
        es: { label: 'Diagnóstico', from: 'de la app', attach: 'Adjuntar diagnóstico ({size})', view: 'Ver el contenido', hint: 'El modelo de tu teléfono, los ajustes de la app, las interrupciones recientes de la grabación y el registro de eventos de la app. De las últimas noches, el tiempo de sueño y el número de episodios. Sin grabaciones, notas ni nombres.', close: 'Cerrar' },
        tl: { label: 'Diagnostics', from: 'mula sa app', attach: 'Ilakip ang diagnostics ({size})', view: 'Tingnan ang laman', hint: 'Ang modelo ng iyong phone, mga setting ng app, mga kamakailang pagkaputol ng recording at ang event log ng app. Para sa mga kamakailang gabi, kabuuang tulog at bilang ng mga episode. Walang recording, tala, o pangalan.', close: 'Isara' },
        fr: { label: 'Diagnostic', from: 'de l’app', attach: 'Joindre le diagnostic ({size})', view: 'Voir le contenu', hint: 'Le modèle de votre téléphone, les réglages de l’app, les interruptions récentes d’enregistrement et le journal d’événements de l’app. Pour les nuits récentes, le temps de sommeil et le nombre d’épisodes. Aucun enregistrement, aucune note, aucun nom.', close: 'Fermer' },
        hi: { label: 'डायग्नोस्टिक्स', from: 'ऐप से', attach: 'डायग्नोस्टिक्स जोड़ें ({size})', view: 'क्या शामिल है देखें', hint: 'आपके फ़ोन का मॉडल, ऐप की सेटिंग्स, हाल में रिकॉर्डिंग में आई रुकावटें और ऐप का इवेंट लॉग। हाल की रातों के लिए कुल नींद और एपिसोड की संख्या। कोई रिकॉर्डिंग, नोट या नाम नहीं।', close: 'बंद करें' },
        id: { label: 'Diagnostik', from: 'dari aplikasi', attach: 'Lampirkan diagnostik ({size})', view: 'Lihat isinya', hint: 'Model ponsel Anda, pengaturan aplikasi, gangguan rekaman terbaru, dan log peristiwa aplikasi. Untuk malam-malam terakhir, total tidur dan jumlah episode. Tanpa rekaman, catatan, atau nama.', close: 'Tutup' },
        it: { label: 'Diagnostica', from: 'dall’app', attach: 'Allega la diagnostica ({size})', view: 'Vedi il contenuto', hint: 'Il modello del telefono, le impostazioni dell’app, le interruzioni recenti della registrazione e il registro eventi dell’app. Per le notti recenti, il sonno totale e il numero di episodi. Nessuna registrazione, nota o nome.', close: 'Chiudi' },
        ja: { label: '診断情報', from: 'アプリから', attach: '診断情報を添付（{size}）', view: '内容を見る', hint: 'お使いのスマホの機種、アプリの設定、最近の録音の中断、アプリのイベントログ。最近の夜については、睡眠時間の合計とエピソード数も含まれます。録音データ、メモ、名前は含まれません。', close: '閉じる' },
        ko: { label: '진단 정보', from: '앱에서', attach: '진단 정보 첨부 ({size})', view: '포함된 내용 보기', hint: '휴대폰 모델, 앱 설정, 최근 녹음 중단 기록, 앱 이벤트 로그. 최근 밤의 총 수면 시간과 에피소드 수도 포함됩니다. 녹음 파일, 메모, 이름은 포함되지 않습니다.', close: '닫기' },
        ms: { label: 'Diagnostik', from: 'daripada apl', attach: 'Lampirkan diagnostik ({size})', view: 'Lihat kandungan', hint: 'Model telefon anda, tetapan apl, gangguan rakaman terkini dan log peristiwa apl. Bagi malam-malam terkini, jumlah tidur dan bilangan episod. Tiada rakaman, nota atau nama.', close: 'Tutup' },
        nl: { label: 'Diagnose', from: 'uit de app', attach: 'Diagnose bijvoegen ({size})', view: 'Bekijk de inhoud', hint: 'Je telefoonmodel, de app-instellingen, recente onderbrekingen van de opname en het gebeurtenislogboek van de app. Voor recente nachten: totale slaap en aantal episodes. Geen opnames, notities of namen.', close: 'Sluiten' },
        no: { label: 'Diagnostikk', from: 'fra appen', attach: 'Legg ved diagnostikk ({size})', view: 'Se innholdet', hint: 'Telefonmodellen din, appinnstillingene, nylige avbrudd i opptaket og appens hendelseslogg. For de siste nettene: samlet søvn og antall episoder. Ingen opptak, notater eller navn.', close: 'Lukk' },
        pl: { label: 'Diagnostyka', from: 'z aplikacji', attach: 'Dołącz diagnostykę ({size})', view: 'Zobacz zawartość', hint: 'Model telefonu, ustawienia aplikacji, ostatnie przerwy w nagrywaniu i dziennik zdarzeń aplikacji. Z ostatnich nocy: łączny czas snu i liczba epizodów. Bez nagrań, notatek i imion.', close: 'Zamknij' },
        pt: { label: 'Diagnóstico', from: 'do app', attach: 'Anexar diagnóstico ({size})', view: 'Ver o conteúdo', hint: 'O modelo do seu telefone, as configurações do app, as interrupções recentes da gravação e o registro de eventos do app. Das noites recentes, o tempo total de sono e o número de episódios. Sem gravações, notas ou nomes.', close: 'Fechar' },
        ru: { label: 'Диагностика', from: 'из приложения', attach: 'Приложить диагностику ({size})', view: 'Посмотреть содержимое', hint: 'Модель телефона, настройки приложения, недавние перерывы в записи и журнал событий приложения. За последние ночи: общее время сна и число эпизодов. Без записей, заметок и имён.', close: 'Закрыть' },
        sv: { label: 'Diagnostik', from: 'från appen', attach: 'Bifoga diagnostik ({size})', view: 'Visa innehållet', hint: 'Din telefonmodell, appens inställningar, senaste avbrotten i inspelningen och appens händelselogg. För de senaste nätterna: total sömn och antal episoder. Inga inspelningar, anteckningar eller namn.', close: 'Stäng' },
        th: { label: 'ข้อมูลวินิจฉัย', from: 'จากแอป', attach: 'แนบข้อมูลวินิจฉัย ({size})', view: 'ดูสิ่งที่รวมอยู่', hint: 'รุ่นโทรศัพท์ของคุณ การตั้งค่าแอป การบันทึกที่ถูกขัดจังหวะล่าสุด และบันทึกเหตุการณ์ของแอป รวมถึงเวลานอนรวมและจำนวนช่วงเสียงของคืนล่าสุด ไม่มีไฟล์บันทึกเสียง โน้ต หรือชื่อ', close: 'ปิด' },
        tr: { label: 'Tanılama', from: 'uygulamadan', attach: 'Tanılama verilerini ekle ({size})', view: 'İçeriği gör', hint: 'Telefon modelin, uygulama ayarları, son kayıt kesintileri ve uygulamanın olay günlüğü. Son geceler için toplam uyku ve bölüm sayısı. Kayıt, not veya isim yok.', close: 'Kapat' },
        uk: { label: 'Діагностика', from: 'із застосунку', attach: 'Додати діагностику ({size})', view: 'Переглянути вміст', hint: 'Модель телефона, налаштування застосунку, нещодавні перерви в записі та журнал подій застосунку. За останні ночі: загальний час сну та кількість епізодів. Без записів, нотаток та імен.', close: 'Закрити' },
        'zh-Hans': { label: '诊断信息', from: '来自应用', attach: '附上诊断信息（{size}）', view: '查看包含的内容', hint: '你的手机型号、应用设置、最近的录音中断记录和应用事件日志。还包括最近几晚的总睡眠时间和片段数量。不含录音、备注和姓名。', close: '关闭' },
        'zh-Hant': { label: '診斷資訊', from: '來自 App', attach: '附上診斷資訊（{size}）', view: '查看包含的內容', hint: '你的手機型號、App 設定、最近的錄音中斷紀錄和 App 事件記錄。還包括最近幾晚的總睡眠時間和片段數量。不含錄音、備註和姓名。', close: '關閉' }
    };
    var T = STRINGS[document.documentElement.lang] || STRINGS.en;

    var text = null;
    var attach = null;

    function readFragment() {
        var m = /^#diag=([A-Za-z0-9_-]+)$/.exec(window.location.hash);
        if (!m) return null;
        // Drop the report from the address bar and this history entry before anything else.
        try {
            history.replaceState(history.state, '', window.location.pathname + window.location.search);
        } catch (e) { /* the report stays in the URL; harmless, it never left the phone */ }
        return m[1];
    }

    function base64UrlToBytes(s) {
        var b64 = s.replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        var bin = atob(b64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return bytes;
    }

    function gunzip(bytes) {
        var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).text();
    }

    function utf8Base64(str) {
        var bytes = new TextEncoder().encode(str);
        var bin = '';
        for (var i = 0; i < bytes.length; i += 0x8000) {
            bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        }
        return btoa(bin);
    }

    function sizeLabel(str) {
        var kb = Math.max(1, Math.round(new TextEncoder().encode(str).length / 1024));
        return kb + ' KB';
    }

    function render(form) {
        var anchor = form.querySelector('.contact-trap');
        var wrap = document.createElement('div');
        wrap.className = 'contact-diag';

        var heading = document.createElement('span');
        heading.className = 'contact-label';
        heading.textContent = T.label + ' ';
        var from = document.createElement('span');
        from.className = 'contact-optional';
        from.textContent = T.from;
        heading.appendChild(from);

        var row = document.createElement('label');
        row.className = 'contact-diag-toggle';
        attach = document.createElement('input');
        attach.type = 'checkbox';
        attach.checked = true;
        attach.id = 'contact-diag';
        var caption = document.createElement('span');
        caption.textContent = T.attach.replace('{size}', sizeLabel(text));
        row.appendChild(attach);
        row.appendChild(caption);

        var view = document.createElement('button');
        view.type = 'button';
        view.className = 'contact-diag-view';
        view.textContent = T.view;

        var hint = document.createElement('p');
        hint.className = 'contact-hint';
        hint.textContent = T.hint;

        var dialog = document.createElement('dialog');
        dialog.className = 'contact-diag-dialog';
        dialog.setAttribute('aria-label', T.label);
        var pre = document.createElement('pre');
        pre.textContent = text;
        var close = document.createElement('button');
        close.type = 'button';
        close.className = 'contact-lightbox-close';
        close.setAttribute('aria-label', T.close);
        close.textContent = '×';
        close.addEventListener('click', function () { dialog.close(); });
        dialog.appendChild(pre);
        dialog.appendChild(close);
        view.addEventListener('click', function () { dialog.showModal(); });

        wrap.appendChild(heading);
        wrap.appendChild(row);
        wrap.appendChild(view);
        wrap.appendChild(hint);
        wrap.appendChild(dialog);
        form.insertBefore(wrap, anchor);
    }

    window.SnoreDiag = {
        // Base64 of the UTF-8 report while attached, else undefined (JSON.stringify drops it).
        payload: function () {
            return text && attach && attach.checked ? utf8Base64(text) : undefined;
        },
        // After a successful send: forget the report and remove its controls.
        clear: function () {
            text = null;
            var wrap = document.querySelector('.contact-diag');
            if (wrap) wrap.remove();
        }
    };

    var encoded = readFragment();
    if (!encoded || typeof DecompressionStream === 'undefined') return;
    var form = document.getElementById('contact-form');
    if (!form) return;
    var bytes;
    try { bytes = base64UrlToBytes(encoded); } catch (e) { return; }
    gunzip(bytes).then(function (decoded) {
        if (!decoded) return;
        if (new TextEncoder().encode(decoded).length > MAX_TEXT_BYTES) {
            decoded = decoded.slice(decoded.length - MAX_TEXT_BYTES / 4);
        }
        text = decoded;
        render(form);
    }).catch(function () { /* unreadable report: the form works without it */ });
})();
