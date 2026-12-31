const cards = [...document.querySelectorAll('.photo-card')];
const photos = cards.map((card) => ({
  src: card.querySelector('img').getAttribute('src'),
  alt: card.querySelector('img').getAttribute('alt'),
  caption: card.querySelector('strong').textContent,
}));
const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxCaption = document.querySelector('#lightbox-caption');
const lightboxCounter = document.querySelector('#lightbox-counter');
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt;
  lightboxCaption.textContent = photo.caption;
  lightboxCounter.textContent = `${String(currentPhoto + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
}

cards.forEach((card, index) => card.addEventListener('click', () => {
  showPhoto(index);
  lightbox.showModal();
}));
document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
document.querySelector('.lightbox-prev').addEventListener('click', () => showPhoto(currentPhoto - 1));
document.querySelector('.lightbox-next').addEventListener('click', () => showPhoto(currentPhoto + 1));
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px 70px 0px' });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

const cheersButton = document.querySelector('#cheers-button');
const cheersFeedback = document.querySelector('#cheers-feedback');
cheersButton.addEventListener('click', () => {
  cheersFeedback.textContent = 'Chúc mừng năm mới, cả nhà Hết Xẩy! ✨';
  if (reducedMotion) return;
  const colors = ['#ffc977', '#f79361', '#fa79a8', '#ffffff', '#b48af7'];
  for (let index = 0; index < 70; index += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.setProperty('--left', `${Math.random() * 100}vw`);
    piece.style.setProperty('--color', colors[index % colors.length]);
    piece.style.setProperty('--duration', `${2.8 + Math.random() * 2.6}s`);
    piece.style.setProperty('--rotate', `${Math.random() * 360}deg`);
    piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 220}px`);
    document.body.appendChild(piece);
    piece.addEventListener('animationend', () => piece.remove(), { once: true });
  }
});
