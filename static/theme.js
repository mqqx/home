// Apply shared styles before first paint, even when storage is blocked.
const styles = ['1995', '1998', 'terminal', '2001', '2007', '2012', '2016'];
const shared = new URLSearchParams(location.search).get('theme');
const root = document.documentElement;
if (styles.includes(shared)) root.dataset.era = shared;
try {
	if (shared !== 'today' && !root.dataset.era) {
		const saved = localStorage.getItem('era');
		if (styles.includes(saved)) root.dataset.era = saved;
	}
	const theme = localStorage.getItem('theme');
	if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
} catch {
	// Storage may be blocked by browser settings.
}
