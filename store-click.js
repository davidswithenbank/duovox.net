// Store click counter (20 Oct 2026). When a visitor clicks a Microsoft Store link, tell api.duovox.net so the
// DuoVox admin can show how many visitors go on to open the Store listing. Sends only the site, the product id
// and the page path - nothing about the visitor (no cookie, no id). Never delays or blocks the click.
(function () {
	var URL_ = 'https://api.duovox.net/web/store-click';
	document.addEventListener('click', function (e) {
		var site = location.hostname.replace(/^www\./, ''), body = null;
		var a = e.target && e.target.closest ? e.target.closest('a[href*="apps.microsoft.com/detail/"]') : null;
		if (a) {
			var m = a.href.match(/detail\/([0-9A-Za-z]{12})/);
			if (m) body = JSON.stringify({ site: site, product: m[1], page: location.pathname });
		} else {
			// Video download counter (9 Dec 2026): a click on a link to one of our .mp4 files sends only the
			// file name (without .mp4), the site and the page path - counted per day by the admin.
			var v = e.target && e.target.closest ? e.target.closest('a[href*=".mp4"]') : null;
			var n = v && v.pathname ? v.pathname.split('/').pop().replace(/\.mp4$/i, '').toLowerCase() : '';
			if (n && /^[a-z0-9-]{1,40}$/.test(n)) body = JSON.stringify({ site: site, video: n, page: location.pathname });
		}
		if (!body) return;
		try {
			if (navigator.sendBeacon) navigator.sendBeacon(URL_, new Blob([body], { type: 'text/plain' }));
			else fetch(URL_, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' });
		} catch (err) { /* counting must never break the link */ }
	}, true);
})();

// Visitor source (14 Dec 2026). A visitor who arrives with ?cid=youtube (or x, linkedin, msads...) gets that word in the
// Microsoft Store link in place of "duovoxnet", so Store installs can be split by source. The word names a post or advert,
// never a person; it is read from the page's own address and kept nowhere (no cookie, no storage). Anything that is not
// 1-20 letters and digits is ignored, and links with any other cid (duovoxbuy) are left alone; per-page cids (dvzoom, dvdiscord...) are replaced like duovoxnet. The change is made when the
// link is pressed, in time for a click, a middle click, the right-click menu and the keyboard.
// Microsoft Ads (21 Dec 2026): a visitor whose address has msclkid (Microsoft adds it to every ad click) and no cid of its
// own gets cid=msads, on duovoxbuy links too, so Partner Center can count Store installs from the ads. Same rules: the
// msclkid value is never read, sent or kept; nothing is stored.
(function () {
	var cid = '', ad = false;
	try {
		var q = new URLSearchParams(location.search);
		cid = (q.get('cid') || '').toLowerCase();
		if (!cid && q.has('msclkid')) { cid = 'msads'; ad = true; }
	} catch (err) { return; }
	if (!/^[a-z0-9]{1,20}$/.test(cid)) return;
	var re = ad ? /([?&]cid=)(?:duovoxnet|duovoxbuy|dv[a-z0-9]{1,18})(?=&|#|$)/ : /([?&]cid=)(?:duovoxnet|dv[a-z0-9]{1,18})(?=&|#|$)/;
	function carry(e) {
		try {
			var a = e.target && e.target.closest ? e.target.closest('a[href*="apps.microsoft.com/detail/"]') : null;
			if (a) a.href = a.href.replace(re, '$1' + cid);
		} catch (err) { /* must never break the link */ }
	}
	['pointerdown', 'focusin', 'click'].forEach(function (t) { document.addEventListener(t, carry, true); });
})();
