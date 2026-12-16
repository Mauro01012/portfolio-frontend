// A abertura em CSS começa no primeiro quadro, sem depender do carregamento do GSAP.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const canAnimate = () =>
  window.gsap && !motionPreference.matches && !document.documentElement.hasAttribute('data-keyboard')

function setupMotion() {
  if (!window.gsap) return
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    if (!window.ScrollTrigger) return
    gsap.registerPlugin(ScrollTrigger)
    for (const title of $$('main h2')) {
      // O conteúdo permanece legível mesmo quando a navegação pula uma seção.
      gsap.from(title, {
        y: 18,
        opacity: 0.55,
        duration: 0.6,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        immediateRender: false,
        scrollTrigger: { trigger: title, start: 'top 92%', once: true },
      })
    }
    for (const photo of $$('.photo')) {
      // A margem extra mantém as bordas da foto fora do quadro durante a rolagem.
      gsap.fromTo(
        photo.querySelector('img'),
        { scale: 1.13, yPercent: -4.5 },
        {
          scale: 1.13,
          yPercent: 4.5,
          ease: 'none',
          scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: 0.45 },
        },
      )
    }
  })
}

// Finaliza a troca anterior antes de definir o próximo par de fotos.
let sceneChange
function changePhoto(images, from, to, direction) {
  sceneChange?.progress(1)
  const selected = images[to]
  images.forEach((image, k) => image.classList.toggle('current', k === to))
  if (from === to || !canAnimate() || $('#gallery').open || scrollY >= innerHeight) return
  const previous = images[from]
  const initialMask = direction > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)'
  const pair = [selected, previous]
  sceneChange = gsap
    .timeline({
      onComplete() {
        gsap.set(pair, { clearProps: 'opacity,zIndex,clipPath,transform' })
      },
    })
    .set(previous, { opacity: 1, zIndex: 1 })
    .set(selected, { zIndex: 2 })
    .fromTo(
      selected,
      { clipPath: initialMask },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.68, ease: 'power3.inOut' },
      0,
    )
    .fromTo(
      selected,
      { scale: 1.085, xPercent: direction * 3 },
      { scale: 1, xPercent: 0, duration: 1.08, ease: 'power3.out' },
      0,
    )
    .to(previous, { scale: 1.045, xPercent: -direction * 2, duration: 0.68, ease: 'power2.inOut' }, 0)
}
function transitionGallery(direction) {
  if (!canAnimate()) return
  gsap.fromTo(
    '#full-photo',
    { opacity: 0.35, x: direction * 18 },
    {
      opacity: 1,
      x: 0,
      duration: 0.24,
      ease: 'power3.out',
      overwrite: true,
      clearProps: 'opacity,transform',
    },
  )
}
function focusChange(element) {
  if (canAnimate())
    gsap.fromTo(
      element,
      { opacity: 0.2, y: 4 },
      {
        opacity: 1,
        y: 0,
        duration: 0.2,
        ease: 'power3.out',
        overwrite: true,
        clearProps: 'transform,opacity',
      },
    )
}
motionPreference.addEventListener('change', () => {
  if (motionPreference.matches) sceneChange?.progress(1)
})
setupMotion()
