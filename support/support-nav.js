// ============================================
// ANONYMOUS PAGE COUNTING (GoatCounter)
// ============================================
// Same cookieless counter script.js loads on the homepage and blog. Support
// pages load this file (and the hub/FAQ also load search.js), so both files
// carry it; the flag makes sure a page that loads both is counted once.
(function initPageCount() {
    if (window.__snoreCounted) return;
    window.__snoreCounted = true;
    if (/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname)) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = 'https://snoretimeline.goatcounter.com/count';
    document.head.appendChild(s);
    // Tap and scroll-depth events (see /track.js).
    var t = document.createElement('script');
    t.async = true;
    t.src = '/track.js?v=1';
    document.head.appendChild(t);
}());

// ============================================
// PREFETCH THE NEXT PAGE (Speculation Rules)
// ============================================
// Chrome and Edge start fetching a same-site page when the visitor hovers its
// link (or, on phones, when it settles in view), so the click opens it almost
// at once. Prefetch only downloads the HTML; it runs no scripts, so GoatCounter
// never counts a visit that didn't happen. Prerender would, so don't switch to
// it. Safari and Firefox skip this. Pattern from Chrome's Modern Web Guidance
// guide "improve-next-page-load-performance". Kept in script.js and
// support-nav.js like the counter; the flag stops a page adding it twice.
(function initPrefetch() {
    if (window.__stPrefetch) return;
    window.__stPrefetch = true;
    if (!(window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'))) return;
    var rules = document.createElement('script');
    rules.type = 'speculationrules';
    rules.textContent = JSON.stringify({
        prefetch: [{
            where: { and: [
                { href_matches: '/*' },
                { not: { selector_matches: '[download], [rel~="nofollow"], [href$=".mp4"], [href$=".csv"], [href$=".zip"], [href$=".pdf"]' } }
            ] },
            eagerness: 'moderate'
        }]
    });
    document.head.appendChild(rules);
}());

// ============================================
// KEEP THE HEADER ON ONE LINE
// ============================================
// With large text (the phone's text-size setting) or a long label (some
// languages say "Open the app"), the header row can run past the screen edge.
// Measure instead of guessing breakpoints: if the row overflows, drop the
// wordmark to the logo; if it still overflows, drop the text link; last, let
// the Download label wrap onto two lines. Download always stays. Re-checks whenever the row or the button changes size.
(function fitTopbar() {
    if (window.__stTopbar) return;
    window.__stTopbar = true;
    function run() {
        var bar = document.querySelector('.support-topbar');
        var inner = bar && bar.querySelector('.support-topbar-inner');
        if (!inner) return;
        function check() {
            bar.classList.remove('tb-compact', 'tb-min', 'tb-tight');
            if (inner.scrollWidth <= inner.clientWidth + 1) return;
            bar.classList.add('tb-compact');
            if (inner.scrollWidth <= inner.clientWidth + 1) return;
            bar.classList.add('tb-min');
            if (inner.scrollWidth <= inner.clientWidth + 1) return;
            bar.classList.add('tb-tight');
        }
        check();
        if (window.ResizeObserver) {
            var ro = new ResizeObserver(check);
            ro.observe(inner);
            var cta = inner.querySelector('.support-topbar-cta');
            if (cta) ro.observe(cta);
        } else {
            window.addEventListener('resize', check);
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
}());

// Support Center navigation: single source of truth for page order and grouping.
// Renders the grouped, collapsible, color-coded sidebar and the prev/next pager.
(function () {
    'use strict';

    var m = window.location.pathname.match(/^\/(zh-Hant|zh|ar|da|de|es|fil|fr|hi|id|it|ja|ko|ms|nl|no|pl|pt|ru|sv|th|tr|uk)\//);
    var langPrefix = m ? '/' + m[1] : '';

    // Localized UI strings. Page titles mirror each page's own breadcrumb so the
    // sidebar always matches the translation already published on the page.
    var STRINGS = {
        "en": {groups: {recording: "Recording", results: "Your results", devices: "Devices & health", help: "Help", guides: "Guides"}, allSupport: "All support", previous: "Previous", next: "Next", titles: {"getting-started": "Getting Started", "how-detection-works": "How Detection Works", "storage-and-quality": "Storage & Audio Quality", "siri-and-shortcuts": "Siri, Shortcuts & Widgets", "timeline-and-playback": "Timeline & Playback", "episodes-and-events": "Episodes & Events", "sleep-talk-transcription": "Sleep Talk Transcription", "breathing-disruptions": "Breathing Disruptions", "snore-score": "Snore Score", "sleep-stages": "Sleep Stages", "sleep-score": "Sleep Score & Insights", "apple-watch": "Apple Watch & Biometrics", "snore-nudge": "Snore Nudge", "wake-up-alarm": "Smart Wake Up Alarm", "naps": "Naps", "export-and-sharing": "Export & Sharing", "android": "Android", "faq": "FAQ", "troubleshooting": "Troubleshooting", "accessibility": "Accessibility", "contact": "Contact", "first-week": "Your First Week", "doctor-ready-data": "Doctor-Ready Data", "doctor-report": "Reading a Doctor Report", "test-a-remedy": "Testing a Snoring Fix", "deeper-sleep-data": "Deeper Sleep Data", "analyze-with-ai": "Ask an AI About Your Sleep", "automate-exports": "Automate Your Exports", "record-a-partner": "Tracking a Partner"}},
        "da": {groups: {recording: "Optagelse", results: "Dine resultater", devices: "Enheder og helbred", help: "Hjælp", guides: "Guider"}, allSupport: "Al support", previous: "Forrige", next: "Næste", titles: {"getting-started": "Kom godt i gang", "how-detection-works": "Sådan fungerer registrering", "storage-and-quality": "Lagerplads & lydkvalitet", "siri-and-shortcuts": "Siri, Genveje & Widgets", "timeline-and-playback": "Tidslinje og afspilning", "episodes-and-events": "Episoder og hændelser", "sleep-talk-transcription": "Transskribering af søvntale", "breathing-disruptions": "Vejrtrækningsforstyrrelser", "snore-score": "Snorkescore", "sleep-stages": "Søvnstadier", "sleep-score": "Søvnscore og indsigter", "apple-watch": "Apple Watch og biometri", "snore-nudge": "Snorkeprik", "wake-up-alarm": "Smart vækkealarm", "naps": "Lure", "export-and-sharing": "Eksport og deling", "android": "Android", "faq": "FAQ", "troubleshooting": "Fejlfinding", "accessibility": "Tilgængelighed", "contact": "Kontakt", "first-week": "Din første uge", "doctor-ready-data": "Data til lægen", "doctor-report": "Sådan læses en rapport til lægen", "test-a-remedy": "Test en løsning mod snorken", "deeper-sleep-data": "Dybere søvndata", "record-a-partner": "Optag en partner", "analyze-with-ai": "Spørg en AI", "automate-exports": "Automatisk eksport"}},
        "de": {groups: {recording: "Aufnahme", results: "Deine Ergebnisse", devices: "Geräte & Gesundheit", help: "Hilfe", guides: "Anleitungen"}, allSupport: "Alle Hilfethemen", previous: "Zurück", next: "Weiter", titles: {"getting-started": "Erste Schritte", "how-detection-works": "Wie die Erkennung funktioniert", "storage-and-quality": "Speicher & Audioqualität", "siri-and-shortcuts": "Siri, Kurzbefehle & Widgets", "timeline-and-playback": "Zeitleiste & Wiedergabe", "episodes-and-events": "Episoden & Ereignisse", "sleep-talk-transcription": "Transkription des Sprechens im Schlaf", "breathing-disruptions": "Atemunterbrechungen", "snore-score": "Schnarchscore", "sleep-stages": "Schlafphasen", "sleep-score": "Schlafscore & Einblicke", "apple-watch": "Apple Watch & Biometrie", "snore-nudge": "Schnarch-Stupser", "wake-up-alarm": "Intelligenter Weckalarm", "naps": "Nickerchen", "export-and-sharing": "Export & Teilen", "android": "Android", "faq": "FAQ", "troubleshooting": "Fehlerbehebung", "accessibility": "Barrierefreiheit", "contact": "Kontakt", "first-week": "Deine erste Woche", "doctor-ready-data": "Atemauswertung für den Arzt", "doctor-report": "Bericht für den Arzt lesen", "test-a-remedy": "Eine Schnarchlösung testen", "deeper-sleep-data": "Mehr Schlafdaten", "record-a-partner": "Partner aufnehmen", "analyze-with-ai": "KI befragen", "automate-exports": "Exporte automatisieren"}},
        "es": {groups: {recording: "Grabación", results: "Tus resultados", devices: "Dispositivos y salud", help: "Ayuda", guides: "Guías"}, allSupport: "Toda la ayuda", previous: "Anterior", next: "Siguiente", titles: {"getting-started": "Primeros pasos", "how-detection-works": "Cómo funciona la detección", "storage-and-quality": "Almacenamiento y calidad de audio", "siri-and-shortcuts": "Siri, Atajos y widgets", "timeline-and-playback": "Línea de tiempo y reproducción", "episodes-and-events": "Episodios y eventos", "sleep-talk-transcription": "Transcripción de hablar dormido", "breathing-disruptions": "Interrupciones respiratorias", "snore-score": "Puntuación de ronquidos", "sleep-stages": "Fases del sueño", "sleep-score": "Puntuación e información del sueño", "apple-watch": "Apple Watch y biometría", "snore-nudge": "Toque por ronquido", "wake-up-alarm": "Alarma inteligente para despertar", "naps": "Siestas", "export-and-sharing": "Exportar y compartir", "android": "Android", "faq": "Preguntas frecuentes", "troubleshooting": "Solución de problemas", "accessibility": "Accesibilidad", "contact": "Contacto", "first-week": "Tu primera semana", "doctor-ready-data": "Datos para el médico", "doctor-report": "Leer el informe para el médico", "test-a-remedy": "Probar un remedio contra los ronquidos", "deeper-sleep-data": "Análisis detallado de datos del sueño", "record-a-partner": "Grabar a tu pareja", "analyze-with-ai": "Preguntar a una IA", "automate-exports": "Automatizar exportaciones"}},
        "fr": {groups: {recording: "Enregistrement", results: "Vos résultats", devices: "Appareils et santé", help: "Aide", guides: "Guides"}, allSupport: "Toute l'aide", previous: "Précédent", next: "Suivant", titles: {"getting-started": "Premiers pas", "how-detection-works": "Comment fonctionne la détection", "storage-and-quality": "Stockage et qualité audio", "siri-and-shortcuts": "Siri, Raccourcis et widgets", "timeline-and-playback": "Chronologie et lecture", "episodes-and-events": "Épisodes et événements", "sleep-talk-transcription": "Transcription de la somniloquie", "breathing-disruptions": "Perturbations respiratoires", "snore-score": "Score de ronflement", "sleep-stages": "Phases du sommeil", "sleep-score": "Score de sommeil et analyses", "apple-watch": "Apple Watch et données biométriques", "snore-nudge": "Tape anti-ronflement", "wake-up-alarm": "Alarme de réveil intelligente", "naps": "Siestes", "export-and-sharing": "Export et partage", "android": "Android", "faq": "FAQ", "troubleshooting": "Dépannage", "accessibility": "Accessibilité", "contact": "Contact", "first-week": "Votre première semaine", "doctor-ready-data": "Données pour le médecin", "doctor-report": "Lire un rapport pour le médecin", "test-a-remedy": "Tester une solution contre le ronflement", "deeper-sleep-data": "Données de sommeil approfondies", "record-a-partner": "Enregistrer un partenaire", "analyze-with-ai": "Interroger une IA", "automate-exports": "Automatiser les exportations"}},
        "ja": {groups: {recording: "録音", results: "結果を見る", devices: "デバイスとヘルスケア", help: "ヘルプ", guides: "ガイド"}, allSupport: "サポート一覧", previous: "前へ", next: "次へ", titles: {"getting-started": "はじめに", "how-detection-works": "検出の仕組み", "storage-and-quality": "ストレージと音声品質", "siri-and-shortcuts": "Siri・ショートカット・ウィジェット", "timeline-and-playback": "タイムラインと再生", "episodes-and-events": "エピソードとイベント", "sleep-talk-transcription": "寝言の文字起こし", "breathing-disruptions": "呼吸の乱れ", "snore-score": "いびきスコア", "sleep-stages": "睡眠ステージ", "sleep-score": "睡眠スコアとインサイト", "apple-watch": "Apple Watch とバイオメトリクス", "snore-nudge": "いびきナッジ", "wake-up-alarm": "スマート起床アラーム", "naps": "昼寝", "export-and-sharing": "エクスポートと共有", "android": "Android", "faq": "よくある質問", "troubleshooting": "トラブルシューティング", "accessibility": "アクセシビリティ", "contact": "お問い合わせ", "first-week": "最初の1週間", "doctor-ready-data": "医師向けデータ", "doctor-report": "医師向けレポートの読み方", "test-a-remedy": "いびき対策の効果を測定する", "deeper-sleep-data": "より深く知る睡眠データ", "record-a-partner": "パートナーを記録する", "analyze-with-ai": "AIに質問", "automate-exports": "エクスポートの自動化"}},
        "ko": {groups: {recording: "녹음", results: "결과 보기", devices: "기기 및 건강", help: "도움말", guides: "가이드"}, allSupport: "전체 지원", previous: "이전", next: "다음", titles: {"getting-started": "시작하기", "how-detection-works": "소리 감지 작동 방식", "storage-and-quality": "저장 공간 및 오디오 품질", "siri-and-shortcuts": "Siri, 단축어 및 위젯", "timeline-and-playback": "타임라인 및 재생", "episodes-and-events": "에피소드 및 이벤트", "sleep-talk-transcription": "잠꼬대 텍스트 변환", "breathing-disruptions": "호흡 방해", "snore-score": "코골이 점수", "sleep-stages": "수면 단계", "sleep-score": "수면 점수 및 인사이트", "apple-watch": "Apple Watch & 생체 신호", "snore-nudge": "코골이 넛지", "wake-up-alarm": "스마트 기상 알람", "naps": "낮잠", "export-and-sharing": "내보내기 및 공유", "android": "Android", "faq": "자주 묻는 질문", "troubleshooting": "문제 해결", "accessibility": "손쉬운 사용", "contact": "문의하기", "first-week": "첫 번째 주", "doctor-ready-data": "의사에게 보여줄 데이터", "doctor-report": "진료용 보고서 읽는 법", "test-a-remedy": "코골이 해결책 테스트하기", "deeper-sleep-data": "심층 수면 데이터", "record-a-partner": "파트너 추적하기", "analyze-with-ai": "AI에게 물어보기", "automate-exports": "내보내기 자동화"}},
        "nl": {groups: {recording: "Opnemen", results: "Je resultaten", devices: "Apparaten en gezondheid", help: "Help", guides: "Gidsen"}, allSupport: "Alle ondersteuning", previous: "Vorige", next: "Volgende", titles: {"getting-started": "Aan de slag", "how-detection-works": "Hoe detectie werkt", "storage-and-quality": "Opslag & audiokwaliteit", "siri-and-shortcuts": "Siri, Opdrachten & widgets", "timeline-and-playback": "Tijdlijn & afspelen", "episodes-and-events": "Episodes & gebeurtenissen", "sleep-talk-transcription": "Transcriptie van praten in de slaap", "breathing-disruptions": "Ademhalingsonderbrekingen", "snore-score": "Snurkscore", "sleep-stages": "Slaapfasen", "sleep-score": "Slaapscore & inzichten", "apple-watch": "Apple Watch & biometrie", "snore-nudge": "Snurkpor", "wake-up-alarm": "Slimme wekker", "naps": "Dutjes", "export-and-sharing": "Exporteren & delen", "android": "Android", "faq": "Veelgestelde vragen", "troubleshooting": "Problemen oplossen", "accessibility": "Toegankelijkheid", "contact": "Contact", "first-week": "Je eerste week", "doctor-ready-data": "Gegevens voor de arts", "doctor-report": "Een rapport voor de arts lezen", "test-a-remedy": "Een snurkoplossing testen", "deeper-sleep-data": "Dieper in slaapdata", "record-a-partner": "Partner bijhouden", "analyze-with-ai": "Vraag een AI", "automate-exports": "Exports automatiseren"}},
        "no": {groups: {recording: "Opptak", results: "Resultatene dine", devices: "Enheter og helse", help: "Hjelp", guides: "Veiledninger"}, allSupport: "All støtte", previous: "Forrige", next: "Neste", titles: {"getting-started": "Kom i gang", "how-detection-works": "Slik fungerer deteksjon", "storage-and-quality": "Lagring og lydkvalitet", "siri-and-shortcuts": "Siri, Snarveier og widgets", "timeline-and-playback": "Tidslinje og avspilling", "episodes-and-events": "Episoder & hendelser", "sleep-talk-transcription": "Transkribering av søvnsnakking", "breathing-disruptions": "Pustestanser", "snore-score": "Snorkescore", "sleep-stages": "Søvnstadier", "sleep-score": "Søvnscore og innsikter", "apple-watch": "Apple Watch og biometri", "snore-nudge": "Snork-dult", "wake-up-alarm": "Smart vekkealarm", "naps": "Lurer", "export-and-sharing": "Eksport og deling", "android": "Android", "faq": "Vanlige spørsmål", "troubleshooting": "Feilsøking", "accessibility": "Tilgjengelighet", "contact": "Kontakt", "first-week": "Din første uke", "doctor-ready-data": "Data til legen", "doctor-report": "Slik leses en rapport til legen", "test-a-remedy": "Teste et snorketiltak", "deeper-sleep-data": "Dypere søvndata", "record-a-partner": "Spore inn en partner", "analyze-with-ai": "Spør en KI", "automate-exports": "Automatisk eksport"}},
        "pl": {groups: {recording: "Nagrywanie", results: "Twoje wyniki", devices: "Urządzenia i zdrowie", help: "Pomoc", guides: "Przewodniki"}, allSupport: "Cała pomoc", previous: "Poprzedni", next: "Następny", titles: {"getting-started": "Pierwsze kroki", "how-detection-works": "Jak działa wykrywanie", "storage-and-quality": "Pamięć i jakość dźwięku", "siri-and-shortcuts": "Siri, Skróty i widżety", "timeline-and-playback": "Oś czasu i odtwarzanie", "episodes-and-events": "Epizody i zdarzenia", "sleep-talk-transcription": "Transkrypcja mówienia przez sen", "breathing-disruptions": "Zaburzenia oddychania", "snore-score": "Wynik chrapania", "sleep-stages": "Fazy snu", "sleep-score": "Wynik snu i spostrzeżenia", "apple-watch": "Apple Watch i biometria", "snore-nudge": "Trącenie przy chrapaniu", "wake-up-alarm": "Inteligentny budzik", "naps": "Drzemki", "export-and-sharing": "Eksport i udostępnianie", "android": "Android", "faq": "FAQ", "troubleshooting": "Rozwiązywanie problemów", "accessibility": "Dostępność", "contact": "Kontakt", "first-week": "Twój pierwszy tydzień", "doctor-ready-data": "Dane gotowe dla lekarza", "doctor-report": "Jak czytać raport dla lekarza", "test-a-remedy": "Testowanie sposobu na chrapanie", "deeper-sleep-data": "Głębsza analiza danych snu", "record-a-partner": "Nagrywanie partnera", "analyze-with-ai": "Zapytaj AI", "automate-exports": "Automatyczny eksport"}},
        "ru": {groups: {recording: "Запись", results: "Результаты", devices: "Устройства и здоровье", help: "Помощь", guides: "Руководства"}, allSupport: "Все разделы", previous: "Назад", next: "Далее", titles: {"getting-started": "Начало работы", "how-detection-works": "Как работает обнаружение", "storage-and-quality": "Хранилище и качество аудио", "siri-and-shortcuts": "Siri, Команды и виджеты", "timeline-and-playback": "Шкала времени и воспроизведение", "episodes-and-events": "Эпизоды и события", "sleep-talk-transcription": "Расшифровка разговора во сне", "breathing-disruptions": "Нарушения дыхания", "snore-score": "Оценка храпа", "sleep-stages": "Стадии сна", "sleep-score": "Оценка сна и аналитика", "apple-watch": "Apple Watch и биометрия", "snore-nudge": "Толчок при храпе", "wake-up-alarm": "Умный будильник", "naps": "Дневной сон", "export-and-sharing": "Экспорт и передача данных", "android": "Android", "faq": "Часто задаваемые вопросы", "troubleshooting": "Устранение неполадок", "accessibility": "Универсальный доступ", "contact": "Контакты", "first-week": "Первая неделя", "doctor-ready-data": "Данные для врача", "doctor-report": "Как читать отчёт для врача", "test-a-remedy": "Проверка средства от храпа", "deeper-sleep-data": "Углублённый анализ данных о сне", "record-a-partner": "Запись партнёра", "analyze-with-ai": "Вопросы к ИИ", "automate-exports": "Автоматический экспорт"}},
        "sv": {groups: {recording: "Inspelning", results: "Dina resultat", devices: "Enheter och hälsa", help: "Hjälp", guides: "Guider"}, allSupport: "All support", previous: "Föregående", next: "Nästa", titles: {"getting-started": "Kom igång", "how-detection-works": "Hur detektering fungerar", "storage-and-quality": "Lagring & ljudkvalitet", "siri-and-shortcuts": "Siri, Genvägar & Widgetar", "timeline-and-playback": "Tidslinje & Uppspelning", "episodes-and-events": "Episoder & händelser", "sleep-talk-transcription": "Transkribering av sömnprat", "breathing-disruptions": "Andningsstörningar", "snore-score": "Snarkpoäng", "sleep-stages": "Sömnfaser", "sleep-score": "Sömnpoäng & Insikter", "apple-watch": "Apple Watch & biometri", "snore-nudge": "Snarkknuff", "wake-up-alarm": "Smart väckningsalarm", "naps": "Tupplurar", "export-and-sharing": "Export & Delning", "android": "Android", "faq": "Vanliga frågor", "troubleshooting": "Felsökning", "accessibility": "Hjälpmedel", "contact": "Kontakt", "first-week": "Din första vecka", "doctor-ready-data": "Läkarfärdig data", "doctor-report": "Att läsa en rapport till läkaren", "test-a-remedy": "Testa ett snarkbotemedel", "deeper-sleep-data": "Djupare sömndata", "record-a-partner": "Spela in en partner", "analyze-with-ai": "Fråga en AI", "automate-exports": "Automatisera exporter"}},
        "th": {groups: {recording: "การบันทึก", results: "ผลลัพธ์ของคุณ", devices: "อุปกรณ์และสุขภาพ", help: "ความช่วยเหลือ", guides: "คู่มือ"}, allSupport: "ความช่วยเหลือทั้งหมด", previous: "ก่อนหน้า", next: "ถัดไป", titles: {"getting-started": "เริ่มต้นใช้งาน", "how-detection-works": "การตรวจจับทำงานอย่างไร", "storage-and-quality": "พื้นที่จัดเก็บและคุณภาพเสียง", "siri-and-shortcuts": "Siri, Shortcuts และวิดเจ็ต", "timeline-and-playback": "ไทม์ไลน์และการเล่นเสียง", "episodes-and-events": "ตอนและเหตุการณ์", "sleep-talk-transcription": "การถอดข้อความการละเมอ", "breathing-disruptions": "การรบกวนการหายใจ", "snore-score": "คะแนนการกรน", "sleep-stages": "ระดับการนอนหลับ", "sleep-score": "คะแนนการนอน & ข้อมูลเชิงลึก", "apple-watch": "Apple Watch & ข้อมูลชีวภาพ", "snore-nudge": "สะกิดเตือนการกรน", "wake-up-alarm": "นาฬิกาปลุกอัจฉริยะ", "naps": "การงีบ", "export-and-sharing": "ส่งออก & แชร์", "android": "Android", "faq": "คำถามที่พบบ่อย", "troubleshooting": "การแก้ไขปัญหา", "accessibility": "การช่วยการเข้าถึง", "contact": "ติดต่อ", "first-week": "สัปดาห์แรกของคุณ", "doctor-ready-data": "ข้อมูลสำหรับแพทย์", "doctor-report": "การอ่านรายงานสำหรับแพทย์", "test-a-remedy": "การทดสอบวิธีแก้ไขการกรน", "deeper-sleep-data": "เจาะลึกข้อมูลการนอน", "record-a-partner": "การติดตามคู่นอน", "analyze-with-ai": "ถาม AI", "automate-exports": "ส่งออกอัตโนมัติ"}},
        "tr": {groups: {recording: "Kayıt", results: "Sonuçlarınız", devices: "Cihazlar ve sağlık", help: "Yardım", guides: "Kılavuzlar"}, allSupport: "Tüm destek", previous: "Önceki", next: "Sonraki", titles: {"getting-started": "Başlarken", "how-detection-works": "Algılama Nasıl Çalışır", "storage-and-quality": "Depolama ve Ses Kalitesi", "siri-and-shortcuts": "Siri, Kestirmeler ve Widget'lar", "timeline-and-playback": "Zaman Çizelgesi ve Oynatma", "episodes-and-events": "Epizotlar ve Olaylar", "sleep-talk-transcription": "Uykuda Konuşma Transkripsiyonu", "breathing-disruptions": "Nefes Kesintileri", "snore-score": "Horlama puanı", "sleep-stages": "Uyku Evreleri", "sleep-score": "Uyku Puanı & Eğilimler", "apple-watch": "Apple Watch ve Biyometri", "snore-nudge": "Horlama dürtmesi", "wake-up-alarm": "Akıllı Uyandırma Alarmı", "naps": "Şekerlemeler", "export-and-sharing": "Dışa Aktarma ve Paylaşma", "android": "Android", "faq": "SSS", "troubleshooting": "Sorun Giderme", "accessibility": "Erişilebilirlik", "contact": "İletişim", "first-week": "İlk Haftanız", "doctor-ready-data": "Doktora Hazır Veriler", "doctor-report": "Doktor Raporunu Okuma", "test-a-remedy": "Horlama Çözümünü Test Etmek", "deeper-sleep-data": "Daha Derin Uyku Verisi", "record-a-partner": "Partneri Takip Etmek", "analyze-with-ai": "Yapay zekâya sorun", "automate-exports": "Dışa aktarmayı otomatikleştirme"}},
        "zh": {groups: {recording: "录音", results: "您的结果", devices: "设备与健康", help: "帮助", guides: "指南"}, allSupport: "所有支持", previous: "上一篇", next: "下一篇", titles: {"getting-started": "入门指南", "how-detection-works": "声音检测原理", "storage-and-quality": "存储与音频质量", "siri-and-shortcuts": "Siri、快捷指令与小组件", "timeline-and-playback": "时间轴与回放", "episodes-and-events": "片段与事件", "sleep-talk-transcription": "梦话转写", "breathing-disruptions": "呼吸中断", "snore-score": "打鼾评分", "sleep-stages": "睡眠阶段", "sleep-score": "睡眠评分与洞察", "apple-watch": "Apple Watch 与生命体征", "snore-nudge": "鼾声轻推", "wake-up-alarm": "智能唤醒闹钟", "naps": "小睡", "export-and-sharing": "导出与分享", "android": "Android", "faq": "常见问题", "troubleshooting": "故障排查", "accessibility": "辅助功能", "contact": "联系我们", "first-week": "第一周", "doctor-ready-data": "医疗就诊数据", "doctor-report": "就诊报告解读", "test-a-remedy": "测试止鼾方法", "deeper-sleep-data": "深度睡眠数据", "record-a-partner": "记录伴侣的鼾声", "analyze-with-ai": "问问 AI", "automate-exports": "自动导出"}},
        "ar": {groups: {recording: "التسجيل", results: "نتائجك", devices: "الأجهزة والصحة", help: "المساعدة", guides: "الأدلة"}, allSupport: "كل المساعدة", previous: "السابق", next: "التالي", titles: {"getting-started": "البدء", "how-detection-works": "كيف يعمل الاكتشاف", "storage-and-quality": "التخزين وجودة الصوت", "siri-and-shortcuts": "Siri والاختصارات والأدوات", "timeline-and-playback": "المخطط الزمني والتشغيل", "episodes-and-events": "النوبات والأحداث", "sleep-talk-transcription": "تفريغ الكلام أثناء النوم نصيًا", "breathing-disruptions": "اضطرابات التنفس", "snore-score": "درجة الشخير", "sleep-stages": "مراحل النوم", "sleep-score": "درجة النوم والرؤى", "apple-watch": "Apple Watch والقياسات الحيوية", "snore-nudge": "نغزة الشخير", "wake-up-alarm": "منبه الاستيقاظ الذكي", "naps": "القيلولة", "export-and-sharing": "التصدير والمشاركة", "android": "Android", "faq": "الأسئلة الشائعة", "troubleshooting": "استكشاف الأخطاء وإصلاحها", "accessibility": "تسهيلات الاستخدام", "contact": "اتصل بنا", "first-week": "أسبوعك الأول", "doctor-ready-data": "بيانات جاهزة للطبيب", "doctor-report": "قراءة تقرير الطبيب", "test-a-remedy": "اختبار علاج للشخير", "deeper-sleep-data": "بيانات نوم أعمق", "record-a-partner": "تتبّع الشريك", "analyze-with-ai": "اسأل الذكاء الاصطناعي", "automate-exports": "التصدير التلقائي"}},
        "fil": {groups: {recording: "Pagre-record", results: "Iyong mga resulta", devices: "Mga device at kalusugan", help: "Tulong", guides: "Mga gabay"}, allSupport: "Lahat ng tulong", previous: "Nakaraan", next: "Susunod", titles: {"getting-started": "Pagsisimula", "how-detection-works": "Paano Gumagana ang Pagtukoy", "storage-and-quality": "Storage at Kalidad ng Audio", "siri-and-shortcuts": "Siri, Shortcuts & Widgets", "timeline-and-playback": "Timeline at Playback", "episodes-and-events": "Mga Episode at Event", "sleep-talk-transcription": "Transcription ng Pagsasalita Habang Natutulog", "breathing-disruptions": "Mga Pagkaabala sa Paghinga", "snore-score": "Snore Score", "sleep-stages": "Mga Yugto ng Tulog", "sleep-score": "Sleep Score at Insight", "apple-watch": "Apple Watch at Biometrics", "snore-nudge": "Udyok Kontra Hilik", "wake-up-alarm": "Smart na Alarm sa Paggising", "naps": "Mga Idlip", "export-and-sharing": "Export at Pagbabahagi", "android": "Android", "faq": "FAQ", "troubleshooting": "Pag-troubleshoot", "accessibility": "Accessibility", "contact": "Makipag-ugnayan", "first-week": "Ang Iyong Unang Linggo", "doctor-ready-data": "Data na Handa para sa Doktor", "doctor-report": "Pagbasa ng Report para sa Doktor", "test-a-remedy": "Pagsubok sa Lunas sa Paghilik", "deeper-sleep-data": "Mas Malalim na Datos ng Tulog", "record-a-partner": "Pag-track sa Partner", "analyze-with-ai": "Magtanong sa AI", "automate-exports": "Awtomatikong Pag-export"}},
        "hi": {groups: {recording: "रिकॉर्डिंग", results: "आपके परिणाम", devices: "डिवाइस और स्वास्थ्य", help: "सहायता", guides: "गाइड"}, allSupport: "सभी सहायता", previous: "पिछला", next: "अगला", titles: {"getting-started": "शुरुआत करें", "how-detection-works": "पहचान कैसे काम करती है", "storage-and-quality": "स्टोरेज और ऑडियो गुणवत्ता", "siri-and-shortcuts": "Siri, Shortcuts और Widgets", "timeline-and-playback": "टाइमलाइन और प्लेबैक", "episodes-and-events": "दौर और घटनाएँ", "sleep-talk-transcription": "नींद में बोलने का ट्रांसक्रिप्शन", "breathing-disruptions": "श्वास में रुकावटें", "snore-score": "खर्राटों का स्कोर", "sleep-stages": "नींद के चरण", "sleep-score": "नींद का स्कोर और साप्ताहिक जानकारी", "apple-watch": "Apple Watch और बायोमेट्रिक्स", "snore-nudge": "खर्राटा थपकी", "wake-up-alarm": "स्मार्ट वेक-अप अलार्म", "naps": "झपकियाँ", "export-and-sharing": "एक्सपोर्ट और शेयर करना", "android": "Android", "faq": "सामान्य प्रश्न", "troubleshooting": "समस्या निवारण", "accessibility": "ऐक्सेसिबिलिटी", "contact": "संपर्क", "first-week": "आपका पहला हफ्ता", "doctor-ready-data": "डॉक्टर के लिए तैयार डेटा", "doctor-report": "डॉक्टर रिपोर्ट पढ़ना", "test-a-remedy": "खर्राटों के उपाय का परीक्षण", "deeper-sleep-data": "गहन नींद डेटा", "record-a-partner": "साथी को ट्रैक करना", "analyze-with-ai": "AI से पूछें", "automate-exports": "एक्सपोर्ट ऑटोमेट करें"}},
        "id": {groups: {recording: "Perekaman", results: "Hasil Anda", devices: "Perangkat & kesehatan", help: "Bantuan", guides: "Panduan"}, allSupport: "Semua bantuan", previous: "Sebelumnya", next: "Berikutnya", titles: {"getting-started": "Memulai", "how-detection-works": "Cara Kerja Deteksi", "storage-and-quality": "Penyimpanan & Kualitas Audio", "siri-and-shortcuts": "Siri, Shortcuts & Widget", "timeline-and-playback": "Lini Masa & Pemutaran", "episodes-and-events": "Episode & Kejadian", "sleep-talk-transcription": "Transkripsi Mengigau", "breathing-disruptions": "Gangguan Pernapasan", "snore-score": "Skor Dengkuran", "sleep-stages": "Fase Tidur", "sleep-score": "Skor Tidur & Wawasan", "apple-watch": "Apple Watch & Biometrik", "snore-nudge": "Sentuhan Dengkur", "wake-up-alarm": "Alarm Bangun Pintar", "naps": "Tidur Siang", "export-and-sharing": "Ekspor & Berbagi", "android": "Android", "faq": "FAQ", "troubleshooting": "Pemecahan Masalah", "accessibility": "Aksesibilitas", "contact": "Kontak", "first-week": "Minggu Pertama Anda", "doctor-ready-data": "Data untuk Dokter", "doctor-report": "Membaca Laporan untuk Dokter", "test-a-remedy": "Menguji Solusi Mendengkur", "deeper-sleep-data": "Data Tidur Lebih Mendalam", "record-a-partner": "Melacak Pasangan", "analyze-with-ai": "Tanya AI", "automate-exports": "Otomatiskan Ekspor"}},
        "it": {groups: {recording: "Registrazione", results: "I tuoi risultati", devices: "Dispositivi e salute", help: "Aiuto", guides: "Guide"}, allSupport: "Tutto l'aiuto", previous: "Precedente", next: "Successivo", titles: {"getting-started": "Per iniziare", "how-detection-works": "Come funziona il rilevamento", "storage-and-quality": "Spazio e qualità audio", "siri-and-shortcuts": "Siri, Comandi rapidi e widget", "timeline-and-playback": "Timeline e riproduzione", "episodes-and-events": "Episodi ed eventi", "sleep-talk-transcription": "Trascrizione del sonniloquio", "breathing-disruptions": "Interruzioni respiratorie", "snore-score": "Punteggio del russamento", "sleep-stages": "Fasi del sonno", "sleep-score": "Punteggio del sonno e approfondimenti", "apple-watch": "Apple Watch e dati biometrici", "snore-nudge": "Colpetto anti-russamento", "wake-up-alarm": "Sveglia intelligente", "naps": "Pisolini", "export-and-sharing": "Esportazione e condivisione", "android": "Android", "faq": "FAQ", "troubleshooting": "Risoluzione dei problemi", "accessibility": "Accessibilità", "contact": "Contatti", "first-week": "La tua prima settimana", "doctor-ready-data": "Dati per il medico", "doctor-report": "Leggere un report per il medico", "test-a-remedy": "Testare un rimedio contro il russamento", "deeper-sleep-data": "Dati approfonditi sul sonno", "record-a-partner": "Registrare un partner", "analyze-with-ai": "Chiedere a un'IA", "automate-exports": "Automatizzare le esportazioni"}},
        "ms": {groups: {recording: "Rakaman", results: "Keputusan anda", devices: "Peranti & kesihatan", help: "Bantuan", guides: "Panduan"}, allSupport: "Semua bantuan", previous: "Sebelumnya", next: "Seterusnya", titles: {"getting-started": "Bermula", "how-detection-works": "Cara Pengesanan Berfungsi", "storage-and-quality": "Storan & Kualiti Audio", "siri-and-shortcuts": "Siri, Pintasan & Widget", "timeline-and-playback": "Garis Masa & Main Semula", "episodes-and-events": "Episod & Kejadian", "sleep-talk-transcription": "Transkripsi Igauan", "breathing-disruptions": "Gangguan Pernafasan", "snore-score": "Skor Dengkuran", "sleep-stages": "Peringkat Tidur", "sleep-score": "Skor Tidur & Aliran", "apple-watch": "Apple Watch & Biometrik", "snore-nudge": "Sentuhan Dengkur", "wake-up-alarm": "Penggera Bangun Pintar", "naps": "Tidur Sebentar", "export-and-sharing": "Eksport & perkongsian", "android": "Android", "faq": "Soalan Lazim", "troubleshooting": "Penyelesaian Masalah", "accessibility": "Kebolehcapaian", "contact": "Hubungi", "first-week": "Minggu Pertama Anda", "doctor-ready-data": "Data untuk Doktor", "doctor-report": "Membaca Laporan untuk Doktor", "test-a-remedy": "Menguji Penyelesaian Dengkuran", "deeper-sleep-data": "Data Tidur Mendalam", "record-a-partner": "Menjejak Pasangan", "analyze-with-ai": "Tanya AI", "automate-exports": "Automasikan Eksport"}},
        "pt": {groups: {recording: "Gravação", results: "Os seus resultados", devices: "Dispositivos e saúde", help: "Ajuda", guides: "Guias"}, allSupport: "Toda a ajuda", previous: "Anterior", next: "Seguinte", titles: {"getting-started": "Primeiros passos", "how-detection-works": "Como funciona a deteção", "storage-and-quality": "Armazenamento e Qualidade do Áudio", "siri-and-shortcuts": "Siri, Atalhos & Widgets", "timeline-and-playback": "Linha do tempo e Reprodução", "episodes-and-events": "Episódios & Eventos", "sleep-talk-transcription": "Transcrição de Falar Dormindo", "breathing-disruptions": "Interrupções respiratórias", "snore-score": "Pontuação do ronco", "sleep-stages": "Estágios do sono", "sleep-score": "Pontuação do sono & Resumo", "apple-watch": "Apple Watch e dados biométricos", "snore-nudge": "Toque Anti-ronco", "wake-up-alarm": "Alarme inteligente para acordar", "naps": "Sestas", "export-and-sharing": "Exportação & partilha", "android": "Android", "faq": "FAQ", "troubleshooting": "Resolução de problemas", "accessibility": "Acessibilidade", "contact": "Contacto", "first-week": "A sua primeira semana", "doctor-ready-data": "Dados para o médico", "doctor-report": "Ler o relatório para o médico", "test-a-remedy": "Testar uma solução para o ressonar", "deeper-sleep-data": "Dados de sono mais aprofundados", "record-a-partner": "Registar um parceiro", "analyze-with-ai": "Perguntar a uma IA", "automate-exports": "Automatizar exportações"}},
        "uk": {groups: {recording: "Запис", results: "Ваші результати", devices: "Пристрої та здоров’я", help: "Довідка", guides: "Посібники"}, allSupport: "Уся підтримка", previous: "Назад", next: "Далі", titles: {"getting-started": "Початок роботи", "how-detection-works": "Як працює виявлення", "storage-and-quality": "Сховище та якість звуку", "siri-and-shortcuts": "Siri, Команди й віджети", "timeline-and-playback": "Хронологія та відтворення", "episodes-and-events": "Епізоди та події", "sleep-talk-transcription": "Транскрипція розмов уві сні", "breathing-disruptions": "Порушення дихання", "snore-score": "Оцінка хропіння", "sleep-stages": "Фази сну", "sleep-score": "Оцінка сну та аналіз", "apple-watch": "Apple Watch і біометрія", "snore-nudge": "Поштовх проти хропіння", "wake-up-alarm": "Розумний будильник", "naps": "Денний сон", "export-and-sharing": "Експорт і поширення", "android": "Android", "faq": "Поширені запитання", "troubleshooting": "Усунення проблем", "accessibility": "Доступність", "contact": "Контакти", "first-week": "Ваш перший тиждень", "doctor-ready-data": "Дані для лікаря", "doctor-report": "Як читати звіт для лікаря", "test-a-remedy": "Перевірка засобу від хропіння", "deeper-sleep-data": "Глибші дані про сон", "record-a-partner": "Запис партнера", "analyze-with-ai": "Запитання до ШІ", "automate-exports": "Автоматичний експорт"}},
        "zh-Hant": {groups: {recording: "錄音", results: "你的結果", devices: "裝置與健康", help: "說明", guides: "指南"}, allSupport: "所有支援", previous: "上一篇", next: "下一篇", titles: {"getting-started": "開始使用", "how-detection-works": "偵測原理", "storage-and-quality": "儲存空間與音訊品質", "siri-and-shortcuts": "Siri、捷徑與小工具", "timeline-and-playback": "時間軸與播放", "episodes-and-events": "片段與聲音事件", "sleep-talk-transcription": "說夢話轉錄", "breathing-disruptions": "呼吸中斷", "snore-score": "打鼾分數", "sleep-stages": "睡眠階段", "sleep-score": "睡眠分數與洞察", "apple-watch": "Apple Watch 與生理數據", "snore-nudge": "鼾聲輕推", "wake-up-alarm": "智慧喚醒鬧鐘", "naps": "小睡", "export-and-sharing": "匯出與分享", "android": "Android", "faq": "常見問題", "troubleshooting": "疑難排解", "accessibility": "輔助使用", "contact": "聯絡我們", "first-week": "使用的第一週", "doctor-ready-data": "給醫師的數據", "doctor-report": "看診報告判讀", "test-a-remedy": "測試打鼾改善方法", "deeper-sleep-data": "深入睡眠資料", "record-a-partner": "追蹤伴侶", "analyze-with-ai": "問問 AI", "automate-exports": "自動匯出"}}
    };
    var lang = (m && STRINGS[m[1]]) ? m[1] : 'en';
    var L = STRINGS[lang], EN = STRINGS.en;

    // Title for a slug in the active language, falling back to English.
    function pageTitle(slug) {
        return (L.titles && L.titles[slug]) || EN.titles[slug] || slug;
    }
    // Group label by key, falling back to English.
    function groupLabel(k) {
        return (L.groups && L.groups[k]) || EN.groups[k] || k;
    }

    // Visual sidebar groups, in order. `key` maps to the wayfinding color;
    // `labelKey` selects the translated heading.
    var GROUPS = [
        { labelKey: 'recording', key: 'recording', pages: [
            { slug: 'getting-started' },
            { slug: 'how-detection-works' },
            { slug: 'storage-and-quality' },
            { slug: 'siri-and-shortcuts' },
            { slug: 'wake-up-alarm' },
            { slug: 'naps' }
        ]},
        { labelKey: 'results', key: 'results', pages: [
            { slug: 'timeline-and-playback' },
            { slug: 'episodes-and-events' },
            { slug: 'sleep-talk-transcription' },
            { slug: 'snore-score' },
            { slug: 'breathing-disruptions' },
            { slug: 'sleep-stages' },
            { slug: 'sleep-score' }
        ]},
        { labelKey: 'devices', key: 'devices', pages: [
            { slug: 'apple-watch' },
            { slug: 'snore-nudge' },
            { slug: 'export-and-sharing' },
            { slug: 'android' }
        ]},
        { labelKey: 'help', key: 'help', pages: [
            { slug: 'faq' },
            { slug: 'troubleshooting' },
            { slug: 'accessibility' },
            { slug: 'contact' }
        ]},
        { labelKey: 'guides', key: 'help', pages: [
            { slug: 'first-week', guide: true },
            { slug: 'doctor-ready-data', guide: true },
            { slug: 'doctor-report', guide: true },
            { slug: 'test-a-remedy', guide: true },
            { slug: 'deeper-sleep-data', guide: true },
            { slug: 'analyze-with-ai', guide: true },
            { slug: 'automate-exports', guide: true },
            { slug: 'record-a-partner', guide: true }
        ]}
    ];

    // The footer language switcher reads this to avoid linking to translations that don't exist.
    window.__stLangsFor = {};
    GROUPS.forEach(function (g) { g.pages.forEach(function (p) {
        window.__stLangsFor[p.slug] = p.enOnly ? ['en'] : (p.langs ? ['en'].concat(p.langs) : null);
    }); });

    // Pages not translated yet stay out of the localized sidebars and pagers.
    // `langs` lists the locales that have the page; without it, every locale does.
    if (langPrefix) {
        var lang = langPrefix.slice(1);
        GROUPS.forEach(function (g) { g.pages = g.pages.filter(function (p) { return !p.enOnly && (!p.langs || p.langs.indexOf(lang) !== -1); }); });
    }

    // Flat order for the prev/next pager.
    var ORDER = [];
    GROUPS.forEach(function (g) { g.pages.forEach(function (p) { ORDER.push(p); }); });

    var current = document.body.getAttribute('data-support-page');

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        return n;
    }

    function renderCurrentSubLinks() {
        var sections = document.querySelectorAll('.privacy-section[id]');
        if (!sections.length) return null;
        var sub = el('div', 'support-nav-sub');
        sections.forEach(function (section) {
            var h = section.querySelector('h2');
            if (!h) return;
            var a = el('a', null, h.textContent);
            a.href = '#' + section.id;
            sub.appendChild(a);
        });
        return sub.children.length ? sub : null;
    }

    function renderSidebar() {
        var nav = document.querySelector('.support-sidebar .support-nav');
        if (!nav) return;

        var home = el('a', 'support-nav-home', L.allSupport);
        home.href = langPrefix + '/support/';
        nav.appendChild(home);

        GROUPS.forEach(function (group) {
            var hasCurrent = group.pages.some(function (p) { return p.slug === current; });

            var wrap = el('div', 'support-nav-group');
            wrap.setAttribute('data-group', group.key);
            if (!hasCurrent) wrap.classList.add('is-collapsed');

            var btn = el('button', 'support-nav-group-label');
            btn.type = 'button';
            btn.setAttribute('aria-expanded', hasCurrent ? 'true' : 'false');
            btn.appendChild(el('span', 'support-nav-group-dot'));
            btn.appendChild(document.createTextNode(groupLabel(group.labelKey)));
            btn.addEventListener('click', function () {
                var collapsed = wrap.classList.toggle('is-collapsed');
                btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
            });
            wrap.appendChild(btn);

            var items = el('div', 'support-nav-group-items');
            group.pages.forEach(function (p) {
                var a = el('a', 'support-nav-item', pageTitle(p.slug));
                a.href = langPrefix + '/support/' + p.slug;
                if (p.slug === current) a.classList.add('is-current');
                items.appendChild(a);
            });
            wrap.appendChild(items);
            nav.appendChild(wrap);
        });
    }

    function pagerCell(page, label, cls) {
        var a = el('a', cls);
        a.href = langPrefix + '/support/' + page.slug;
        a.appendChild(el('span', 'pager-label', label));
        a.appendChild(el('span', 'pager-title', pageTitle(page.slug)));
        return a;
    }

    function renderPager() {
        var pager = document.getElementById('support-pager');
        if (!pager || !current) return;
        var i = ORDER.findIndex(function (p) { return p.slug === current; });
        if (i === -1) return;

        if (i > 0) {
            pager.appendChild(pagerCell(ORDER[i - 1], L.previous, 'pager-prev'));
        } else {
            var hub = el('a', 'pager-prev');
            hub.href = langPrefix + '/support/';
            hub.appendChild(el('span', 'pager-label', L.previous));
            hub.appendChild(el('span', 'pager-title', L.allSupport));
            pager.appendChild(hub);
        }
        if (i < ORDER.length - 1) {
            pager.appendChild(pagerCell(ORDER[i + 1], L.next, 'pager-next'));
        } else {
            pager.appendChild(el('span', 'pager-spacer'));
        }
    }

    renderSidebar();
    renderPager();
})();

/* Magnify pop-out connectors: draw a "zoom cone" from the highlighted
   region on the phone to the zoomed-in detail card. */
(function () {
    var SVGNS = 'http://www.w3.org/2000/svg';
    function draw() {
        var wide = window.matchMedia('(min-width: 681px)').matches;
        document.querySelectorAll('.feature-magnify').forEach(function (fm) {
            var region = fm.querySelector('.magnify-region');
            var img = fm.querySelector('.magnify-detail img');
            var svg = fm.querySelector('.magnify-connector');
            if (!region || !img) return;
            if (!wide) { if (svg) svg.innerHTML = ''; return; }
            if (!svg) {
                svg = document.createElementNS(SVGNS, 'svg');
                svg.setAttribute('class', 'magnify-connector');
                svg.setAttribute('aria-hidden', 'true');
                fm.insertBefore(svg, fm.firstChild);
            }
            var f = fm.getBoundingClientRect();
            var r = region.getBoundingClientRect();
            var d = img.getBoundingClientRect();
            svg.setAttribute('width', f.width);
            svg.setAttribute('height', f.height);
            svg.setAttribute('viewBox', '0 0 ' + f.width + ' ' + f.height);
            var rx = r.right - f.left, rt = r.top - f.top, rb = r.bottom - f.top;
            var dx = d.left - f.left, dt = d.top - f.top, db = d.bottom - f.top;
            svg.innerHTML =
                '<polygon class="mc-fill" points="' + rx + ',' + rt + ' ' + dx + ',' + dt + ' ' + dx + ',' + db + ' ' + rx + ',' + rb + '"/>' +
                '<line class="mc-line" x1="' + rx + '" y1="' + rt + '" x2="' + dx + '" y2="' + dt + '"/>' +
                '<line class="mc-line" x1="' + rx + '" y1="' + rb + '" x2="' + dx + '" y2="' + db + '"/>' +
                '<circle class="mc-dot" cx="' + rx + '" cy="' + ((rt + rb) / 2) + '" r="3"/>';
        });
    }
    if (document.querySelector('.feature-magnify')) {
        window.addEventListener('load', draw);
        window.addEventListener('resize', draw);
        document.querySelectorAll('.feature-magnify img').forEach(function (im) {
            if (!im.complete) im.addEventListener('load', draw);
        });
        if (window.ResizeObserver) {
            var ro = new ResizeObserver(function () { draw(); });
            document.querySelectorAll('.feature-magnify').forEach(function (fm) { ro.observe(fm); });
        }
        draw();
    }
})();

/* Route the "Open app" button to the visitor's store: Android -> Google Play,
   iOS and desktop keep the App Store link already in the markup. */
(function () {
    var cta = document.querySelector('.support-topbar-cta');
    if (cta && /Android/i.test(navigator.userAgent || '')) {
        cta.setAttribute('href', 'https://play.google.com/store/apps/details?id=com.meneliktucker.snoretimeline');
    }
})();

/* Footer language switcher: each language links to the current page, so readers
   stay where they are when switching. Reuses the homepage .lang-switcher styles. */
(function () {
    var col = document.querySelector('.support-footer .support-footer-col');
    if (!col) return;
    var LANGS = [
        ['en', 'ca', 'English'], ['ar', 'sa', 'العربية'], ['zh', 'cn', '中文'],
        ['zh-Hant', 'tw', '繁體中文'], ['da', 'dk', 'Dansk'], ['nl', 'nl', 'Nederlands'],
        ['fil', 'ph', 'Filipino'], ['fr', 'fr', 'Français'], ['de', 'de', 'Deutsch'],
        ['hi', 'in', 'हिन्दी'], ['id', 'id', 'Bahasa Indonesia'], ['it', 'it', 'Italiano'],
        ['ja', 'jp', '日本語'], ['ko', 'kr', '한국어'], ['ms', 'my', 'Bahasa Melayu'],
        ['no', 'no', 'Norsk'], ['pl', 'pl', 'Polski'], ['pt', 'pt', 'Português'],
        ['ru', 'ru', 'Русский'], ['es', 'es', 'Español'], ['sv', 'se', 'Svenska'],
        ['th', 'th', 'ไทย'], ['tr', 'tr', 'Türkçe'], ['uk', 'ua', 'Українська']
    ];
    var m = window.location.pathname.match(/^\/(zh-Hant|zh|ar|da|de|es|fil|fr|hi|id|it|ja|ko|ms|nl|no|pl|pt|ru|sv|th|tr|uk)\/support\//);
    var cur = m ? m[1] : 'en';
    var slug = document.body.getAttribute('data-support-page') || '';
    var rest = 'support/' + slug;
    // A page that isn't translated into a language sends that language to its support home instead.
    var have = (window.__stLangsFor || {})[slug];
    function href(code) {
        var path = (!have || have.indexOf(code) !== -1) ? rest : 'support/';
        return (code === 'en' ? '' : '/' + code) + '/' + path;
    }
    var c = LANGS.filter(function (l) { return l[0] === cur; })[0] || LANGS[0];
    var opts = LANGS.map(function (l) {
        return '<a href="' + href(l[0]) + '"' + (l[0] === cur ? ' class="active"' : '') +
            '><img class="lang-flag" src="/flags/' + l[1] + '.svg" alt=""><span class="lang-name">' + l[2] + '</span></a>';
    }).join('');
    col.insertAdjacentHTML('beforeend',
        '<div class="lang-switcher"><button class="lang-switcher-btn" aria-label="Change language">' +
        '<img class="lang-flag" src="/flags/' + c[1] + '.svg" alt=""><span>' + c[2] + '</span>' +
        '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
        '</button><div class="lang-dropdown">' + opts + '</div></div>');

    var sw = col.querySelector('.lang-switcher'), btn = sw.querySelector('.lang-switcher-btn'), backdrop = null;
    var isMobile = function () { return window.matchMedia('(max-width: 600px)').matches; };
    snoreLangA11y(btn, sw.querySelector('.lang-dropdown'));
    function close(restoreFocus) {
        var wasOpen = sw.classList.contains('open');
        sw.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('lang-sheet-open'); if (backdrop) { backdrop.remove(); backdrop = null; }
        if (restoreFocus === true && wasOpen) btn.focus();
    }
    function open() {
        sw.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
        if (isMobile()) { document.body.classList.add('lang-sheet-open'); backdrop = document.createElement('div'); backdrop.className = 'lang-backdrop'; backdrop.addEventListener('click', function () { close(); }); document.body.appendChild(backdrop); }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); sw.classList.contains('open') ? close() : open(); });
    document.addEventListener('click', function (e) { if (!sw.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
})();

// Platform-aware topbar "Download" CTA: swap Apple → Android robot + Play on Android.
(function () {
    if (!/android/i.test(navigator.userAgent || '')) return;
    var play = 'https://play.google.com/store/apps/details?id=com.meneliktucker.snoretimeline';
    var robot = '<path d="M17.6 9.48l1.84-3.18a.4.4 0 0 0-.15-.55.4.4 0 0 0-.54.16l-1.86 3.23a11.4 11.4 0 0 0-9.78 0L5.25 5.91a.4.4 0 0 0-.54-.16.4.4 0 0 0-.15.55L6.4 9.48A10.8 10.8 0 0 0 1 17.5h22a10.8 10.8 0 0 0-5.4-8.02zM7 14.75a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/>';
    document.querySelectorAll('[data-store-cta]').forEach(function (a) {
        a.setAttribute('href', play);
        var icon = a.querySelector('.store-cta-icon');
        if (icon) icon.innerHTML = robot;
    });
}());

// Resume autoplaying clips after a backgrounded tab is reopened without a refresh.
// iOS suspends them and never restarts them, leaving the tour clip frozen on a
// half-rendered frame. play() only, never load(): load() resets the element and
// leaves it painting nothing but its background.
(function initVideoResume() {
    function reviveAll() {
        Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) {
            if (!v.paused || v.hasAttribute('controls')) return;
            // A lazy clip that hasn't loaded yet starts itself when scrolled to.
            if (v.getAttribute('loading') === 'lazy' && v.readyState === 0) return;
            var p = v.play();
            if (p && p.catch) {
                p.catch(function () { try { v.currentTime = 0; } catch (e) {} });
            }
        });
    }
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') reviveAll();
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) reviveAll(); });
}());

// Language switcher accessibility, shared by script.js and support-nav.js.
// The button's spoken name starts with its visible language name ("Language:
// English" rather than "Change language"), it reports open/closed, and each
// language in the list is marked with its own lang so screen readers say it
// in the right voice.
function snoreLangA11y(btn, list) {
    var WORD = { en: 'Language', ar: 'اللغة', da: 'Sprog', de: 'Sprache', es: 'Idioma', tl: 'Wika',
        fr: 'Langue', hi: 'भाषा', id: 'Bahasa', it: 'Lingua', ja: '言語', ko: '언어', ms: 'Bahasa',
        nl: 'Taal', no: 'Språk', pl: 'Język', pt: 'Idioma', ru: 'Язык', sv: 'Språk', th: 'ภาษา',
        tr: 'Dil', uk: 'Мова', 'zh-Hans': '语言', 'zh-Hant': '語言' };
    var word = WORD[document.documentElement.lang] || WORD.en;
    var shown = btn.querySelector('span');
    var name = shown ? shown.textContent.trim() : '';
    btn.setAttribute('aria-label', name ? name + ', ' + word : word);
    btn.setAttribute('aria-expanded', 'false');
    if (!list) return;
    if (!list.id) list.id = 'lang-list-' + Math.random().toString(36).slice(2, 8);
    btn.setAttribute('aria-controls', list.id);
    var CODE = { fil: 'tl', zh: 'zh-Hans', 'zh-Hant': 'zh-Hant' };
    Array.prototype.forEach.call(list.querySelectorAll('a'), function (a) {
        var m = (a.getAttribute('href') || '').match(/^\/(zh-Hant|[a-z]{2,3})(?=\/|$)/);
        var code = m && m[1] !== 'support' && m[1] !== 'blog' ? m[1] : 'en';
        var label = a.querySelector('.lang-name');
        if (label) label.setAttribute('lang', CODE[code] || code);
        if (a.classList.contains('active')) a.setAttribute('aria-current', 'page');
    });
}
