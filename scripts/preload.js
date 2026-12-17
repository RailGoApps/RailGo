const preloadedPages = new Set();

export function preloadPages(urls) {
	// #ifdef H5
	preloadPageUrls(urls);
	// #endif
	// #ifdef APP-PLUS
	preloadPageUrls(urls);
	// #endif
}

function preloadPageUrls(urls) {
	if (typeof uni.preloadPage !== 'function') return;

	urls.forEach((url) => {
		if (preloadedPages.has(url)) return;
		preloadedPages.add(url);
		uni.preloadPage({
			url,
			fail: () => preloadedPages.delete(url)
		});
	});
}
