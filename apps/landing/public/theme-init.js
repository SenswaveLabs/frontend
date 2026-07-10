(() => {
  try {
    const e = localStorage.getItem('theme-storage');
    const t = e ? JSON.parse(e).state.theme : 'system';
    if (t === 'dark' || (t !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (error) {
    console.warn('Failed to initialize theme', error);
  }
})();
