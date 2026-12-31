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

const story = document.querySelector('#story');
const frames = story.querySelector('.frames');
const timeline = story.querySelector('.timeline');
const memoryLine = story.querySelector('#memory-line');
const pauseButton = story.querySelector('[data-pause]');
const timer = story.querySelector('[role="timer"]');
const captions = [
  '2026, nhớ nhất vẫn là tiếng cụng ly.',
  'Chỉ cần một tin “tối nay rảnh hông?” là đủ một bàn.',
  'Tới sinh nhật, có bánh, có bia, có tụi mình.',
  'Ước gì năm nào cũng đông đủ vầy.',
  'Nè, nhìn vô máy coi! Một, hai, ba…',
  'Rồi nhạc lên, ai còn ngồi yên nổi!',
  'Cảm ơn từng ly bia mọi người mời nhau.',
  'Cảm ơn vì suốt một năm qua, tụi mình đã có nhau.'
];
const markers = photos.map(() => timeline.appendChild(document.createElement('i')));
let slide = 0;
let paused = false;
let timeout;
let revision = 0;
let animation;

function setScene(scene) {
  clearTimeout(timeout);
  revision++;
  story.dataset.scene = scene;
  for (const name of ['memories', 'count', 'greeting']) {
    story.querySelector('.' + name).hidden = name !== scene;
  }
}

function playSlide(index) {
  if (index === photos.length) return countdown();
  setScene('memories');
  slide = index;
  paused = false;
  pauseButton.textContent = 'Tạm dừng';
  const version = revision;
  const photo = cards[index].querySelector('img');
  photo.loading = 'eager';
  memoryLine.textContent = captions[index];
  markers.forEach((marker, i) => marker.classList.toggle('lit', i <= index));

  function display() {
    if (version !== revision) return;
    clearTimeout(timeout);
    if (photo.naturalWidth) {
      const frame = document.createElement('div');
      frame.style.setProperty('--photo', 'url("' + photo.src + '")');
      frames.append(frame);
      if (frames.children.length > 2) frames.firstChild.remove();
    }
    if (!paused) timeout = setTimeout(() => playSlide(index + 1), 3500);
    if (cards[index + 1]) cards[index + 1].querySelector('img').loading = 'eager';
  }

  if (photo.complete) display();
  else {
    timeout = setTimeout(() => {
      if (!paused) playSlide(index + 1);
    }, 8000);
    photo.decode().then(display, display);
  }
}

function countdown() {
  setScene('count');
  frames.replaceChildren();
  let seconds = 10;
  function tick() {
    if (seconds === 0) return celebrate();
    timer.textContent = seconds--;
    timer.getAnimations().forEach(effect => effect.cancel());
    if (!reducedMotion) timer.animate([{opacity: 0, transform: 'scale(1.35)'}, {opacity: 1, transform: 'scale(1)'}], 380);
    timeout = setTimeout(tick, 1000);
  }
  tick();
}

function celebrate() {
  setScene('burst');
  if (!reducedMotion) fireworks();
  timeout = setTimeout(() => {
    setScene('greeting');
    story.querySelector('.greeting button').focus({preventScroll:true});
  }, reducedMotion ? 0 : 1400);
}

function openStory(start) {
  cancelAnimationFrame(animation);
  frames.replaceChildren();
  if (!story.open) story.showModal();
  story.querySelector('[data-close]').focus({preventScroll:true});
  if (start) playSlide(0);
  else countdown();
}

document.querySelectorAll('[data-recap]').forEach(button => {
  button.addEventListener('click', () => openStory(true));
});
document.querySelectorAll('[data-countdown]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    openStory(false);
  });
});
story.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => {
    story.close();
    if (button.closest('.greeting')) location.hash = 'loi-nhan';
  });
});
story.addEventListener('close', () => {
  setScene('closed');
  cancelAnimationFrame(animation);
  frames.replaceChildren();
});
story.querySelector('[data-next]').onclick = () => playSlide(slide + 1);
story.querySelector('.memories [data-skip]').onclick = countdown;
story.querySelector('.count [data-skip]').onclick = celebrate;
pauseButton.onclick = () => {
  paused = !paused;
  pauseButton.textContent = paused ? 'Tiếp tục' : 'Tạm dừng';
  clearTimeout(timeout);
  if (!paused) timeout = setTimeout(() => playSlide(slide + 1), 3500);
};

function fireworks() {
  const canvas = story.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const colors = ['#ffd98c', '#ff8ab7', '#c3a2ff', '#76ebff', '#fff4ce'];
  const start = performance.now();
  let sparks = [];
  let nextBurst = 0;
  let burst = 0;

  function draw(now) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    const elapsed = now - start;
    if (elapsed >= nextBurst && elapsed < 10500) {
      const x = w * (burst % 2 ? .65 : .15) + Math.random() * w * .2;
      const y = h * (.12 + Math.random() * .35);
      const color = colors[burst++ % colors.length];
      for (let i = 0; i < 85; i++) {
        const angle = i * Math.PI * 2 / 85;
        const speed = Math.min(w, h) * (.12 + Math.random() * .42);
        sparks.push({x,y,color, born:now, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed});
      }
      nextBurst = elapsed + 390 + Math.random() * 210;
    }
    ctx.globalCompositeOperation = 'lighter';
    sparks = sparks.filter(s => now - s.born < 1600);
    for (const s of sparks) {
      const t = (now - s.born) / 1000;
      ctx.globalAlpha = (1 - t / 1.6) ** 1.5;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const age of [Math.max(0, t - .065), t]) {
        const distance = 1 - Math.exp(-age * 1.8);
        ctx.lineTo(s.x + s.vx * distance, s.y + s.vy * distance + 55 * age * age);
      }
      ctx.stroke();
    }
    if (sparks.length || elapsed < 10500) animation = requestAnimationFrame(draw);
  }
  animation = requestAnimationFrame(draw);
}
