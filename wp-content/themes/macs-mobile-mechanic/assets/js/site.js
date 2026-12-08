/* Mac's Mobile Mechanic — front-end behaviour (no dependencies). */
(function () {
	'use strict';

	/* YouTube Shorts: swap the thumbnail for the player only when tapped. */
	document.addEventListener('click', function (e) {
		var btn = e.target.closest('.macs-short__play');
		if (!btn) return;
		var id = btn.getAttribute('data-yt');
		var frame = document.createElement('iframe');
		frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&playsinline=1&rel=0';
		frame.title = btn.getAttribute('aria-label') || 'YouTube video';
		frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
		frame.allowFullscreen = true;
		btn.replaceWith(frame);
	});

	/* Work gallery: turn the three photo groups into tabs. */
	document.querySelectorAll('.macs-tabs').forEach(function (wrap) {
		var panels = wrap.querySelectorAll('.macs-tab-panel');
		if (panels.length < 2) return;
		var bar = document.createElement('div');
		bar.className = 'macs-tabbar';
		bar.setAttribute('role', 'tablist');
		panels.forEach(function (panel, i) {
			var title = panel.querySelector('.macs-tab-panel__title');
			var id = 'macs-tab-' + i;
			panel.id = panel.id || id + '-panel';
			panel.setAttribute('role', 'tabpanel');
			var b = document.createElement('button');
			b.type = 'button';
			b.id = id;
			b.setAttribute('role', 'tab');
			b.setAttribute('aria-controls', panel.id);
			b.textContent = title ? title.textContent : 'Photos ' + (i + 1);
			b.addEventListener('click', function () { select(i); });
			bar.appendChild(b);
		});
		function select(n) {
			bar.querySelectorAll('button').forEach(function (b, i) {
				b.setAttribute('aria-selected', i === n ? 'true' : 'false');
				b.tabIndex = i === n ? 0 : -1;
			});
			panels.forEach(function (p, i) { p.hidden = i !== n; });
		}
		bar.addEventListener('keydown', function (e) {
			if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
			var btns = Array.prototype.slice.call(bar.querySelectorAll('button'));
			var cur = btns.indexOf(document.activeElement);
			var next = (cur + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
			btns[next].focus();
			select(next);
		});
		wrap.insertBefore(bar, panels[0]);
		wrap.classList.add('is-js');
		select(0);
	});

	/* Static preview copy: no server, so submitting the form opens a text instead. */
	document.querySelectorAll('.macs-form[data-static]').forEach(function (f) {
		f.addEventListener('submit', function (e) {
			e.preventDefault();
			var b = f.querySelector('.macs-form__sms');
			if (b) b.click();
		});
	});

	/* Booking form: "Send as a text instead" opens the phone's SMS app pre-filled. */
	document.querySelectorAll('.macs-form__sms').forEach(function (btn) {
		btn.addEventListener('click', function () {
			var f = btn.closest('form');
			var v = function (n) { var el = f.querySelector('[name="macs_' + n + '"]'); return el ? el.value.trim() : ''; };
			var vehicle = [v('year'), v('make'), v('model')].filter(Boolean).join(' ');
			var lines = ['Hi Mac, I found you on your website.'];
			if (v('name')) lines.push('Name: ' + v('name'));
			if (vehicle) lines.push('Vehicle: ' + vehicle);
			if (v('location')) lines.push('Location: ' + v('location'));
			if (v('issue')) lines.push('Issue: ' + v('issue'));
			var sep = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) ? '&' : '?';
			window.location.href = 'sms:' + btn.getAttribute('data-sms') + sep + 'body=' + encodeURIComponent(lines.join('\n'));
		});
	});

})();
