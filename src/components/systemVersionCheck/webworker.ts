const metaRegex = /<meta[^>]+name="version"[^>]+content="([^"]+)">/g;

self.onmessage = (e: MessageEvent) => {
    const { data } = e;
    const { url } = data;

    fetch(url)
        .then(response => {
            if (response.ok) {
                return response.text();
            }

            throw new Error('Network response was not ok.');
        })
        .then(html => {
            const metaTags = html.match(metaRegex) || [];
            const target = metaTags.find(i => i.includes('version'));
            if (target) {
                const key = 'content="';
                const startIndex = target.lastIndexOf(key) + key.length;
                const lastIndex = target.lastIndexOf('">');
                const latestVersion = target.slice(startIndex, lastIndex);
                self.postMessage(latestVersion);
            }
        });
};
