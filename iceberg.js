const iceberg = document.querySelector('.berg');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      iceberg.classList.add('entered');
      observer.disconnect();
    }
  }, { threshold: 0.12 });
  observer.observe(iceberg.querySelector('.sea'));
}
