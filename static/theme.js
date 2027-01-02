// Restore the preference before the first paint, including on full-page navigation.
try {
	const era = localStorage.getItem('era');
if (era && ['1995','2001','2007','2012','2016'].includes(era)) document.documentElement.dataset.era=era;
const theme = localStorage.getItem('theme');
	if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {
	// Storage may be blocked by browser settings.
}
