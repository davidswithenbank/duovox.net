/* YouTube videos on this site start with captions off (they covered the words shown in the videos). The CC button still turns them on. */
(function () {
    var YT = 'https://www.youtube-nocookie.com';
    document.addEventListener('load', function (e) {
        var f = e.target;
        if (!f || f.tagName !== 'IFRAME' || f.src.indexOf(YT + '/embed/') || f.src.indexOf('enablejsapi=1') < 0) return;
        function say(o) { o.id = 1; o.channel = 'widget'; if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify(o), YT); }
        function off() { say({ event: 'command', func: 'unloadModule', args: ['captions'] }); }
        function hear(m) {
            if (m.source !== f.contentWindow || m.origin !== YT) return;
            var d; try { d = JSON.parse(m.data); } catch (x) { return; }
            var t = d.info && d.info.currentTime;
            if (t > 1.5) { removeEventListener('message', hear); return; }   /* from here on the visitor's own CC choice stands */
            if (d.event === 'onReady' || d.event === 'apiInfoDelivery' || (d.info && d.info.playerState === 1)) off();
        }
        addEventListener('message', hear);
        say({ event: 'listening' });
    }, true);
})();
