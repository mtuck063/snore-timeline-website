// Like and dislike buttons for every .prompt[data-vote] card.
// Totals come from the votes Worker (votes-worker/). The visitor's own vote is
// kept in localStorage, so it survives a refresh and shows at once. A vote that
// couldn't be sent stays there and goes out on the next visit.
(function () {
    'use strict';
    var ENDPOINT = 'https://votes.snoretimeline.com';
    var KEY = 'prompt-votes';
    var ICON = 'M7 10v11H3V10h4zm2 11V9.5L13.5 2l1.2.6c.8.4 1.2 1.3 1 2.2L14.8 9H20a2 2 0 0 1 2 2.4l-1.6 8A2 2 0 0 1 18.4 21H9z';
    // Translated pages put their labels on the script tag. {n} is the count.
    var LABELS = document.currentScript.dataset;
    var cards = {};
    var totals = {};   // prompt: [up, down] as the server last reported them
    var mine = {};     // prompt: { vote, sent }, sent being what the server has counted
    var queue = Promise.resolve();

    try { mine = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mine = {}; }
    function save() {
        try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) { /* private mode */ }
    }
    function own(id) { return mine[id] || (mine[id] = { vote: 0, sent: 0 }); }

    function render(id) {
        var me = own(id);
        [1, -1].forEach(function (value, i) {
            var button = cards[id][i];
            var total = totals[id] ? totals[id][i] : 0;
            var count = Math.max(0, total - (me.sent === value) + (me.vote === value));
            button.setAttribute('aria-pressed', String(me.vote === value));
            var name = value === 1 ? 'like' : 'dislike';
            var label = count
                ? LABELS[name + 'Count'] || (value === 1 ? 'Like' : 'Dislike') + ' this prompt, {n} so far'
                : LABELS[name] || (value === 1 ? 'Like' : 'Dislike') + ' this prompt';
            button.setAttribute('aria-label', label.replace('{n}', count));
            button.lastChild.textContent = count || '';
        });
    }

    // One request at a time, so a reply never overwrites a newer total.
    function request(options) {
        return fetch(ENDPOINT, options).then(function (res) {
            return res.json().then(function (data) {
                if (!data.ok) throw new Error(data.error);
                Object.keys(data.counts).forEach(function (id) { totals[id] = data.counts[id]; });
            });
        });
    }
    function sync(id) {
        queue = queue.then(function () {
            var me = own(id);
            var vote = me.vote;
            if (vote === me.sent) return;
            return request({
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: id, from: me.sent, to: vote })
            }).then(function () {
                me.sent = vote;
                save();
                render(id);
            });
        }).catch(function () { /* kept in localStorage for next time */ });
    }

    document.querySelectorAll('.prompt[data-vote]').forEach(function (card) {
        var id = card.getAttribute('data-vote');
        var group = document.createElement('span');
        group.className = 'prompt-votes';
        cards[id] = [1, -1].map(function (value) {
            var button = document.createElement('button');
            button.type = 'button';
            button.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"' +
                (value === -1 ? ' style="transform:rotate(180deg)"' : '') + '><path d="' + ICON + '"/></svg><span></span>';
            button.addEventListener('click', function () {
                var me = own(id);
                me.vote = me.vote === value ? 0 : value;
                save();
                render(id);
                sync(id);
            });
            group.appendChild(button);
            return button;
        });
        card.appendChild(group);
        render(id);
    });

    queue = queue.then(function () { return request(); }).catch(function () {});
    queue.then(function () { Object.keys(cards).forEach(render); });
    Object.keys(cards).forEach(sync);
})();
