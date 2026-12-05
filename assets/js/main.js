(() => {
  const projects = window.KI_FORGE_PROJECTS || []
  const grid = document.querySelector('#project-grid')
  if (!grid) return
  const input = document.querySelector('#site-search')
  const clearButton = document.querySelector('.search-clear')
  const suggestionBox = document.querySelector('.suggestions')
  const resultCount = document.querySelector('#result-count')
  const emptyState = document.querySelector('#empty-state')
  const categories = [...document.querySelectorAll('.category')]
  let activeCategory = 'All websites'
  let activeIndex = -1
  let lastFocused = null
  const synonyms = { restaurant: ['catering', 'restaurant & catering', 'food'], clothes: ['fashion', 'boutique', 'e-commerce'], clothing: ['fashion', 'boutique', 'e-commerce'], shop: ['online store', 'e-commerce', 'boutique'], 'online store': ['shop', 'e-commerce', 'fashion'], furniture: ['furniture websites', 'home', 'interior'], portfolio: ['personal portfolios', 'personal'], 'landing page': ['landing pages', 'business websites'] }
  const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
  const queryTerms = (query) => { const term = normalize(query); return [term, ...(synonyms[term] || [])] }
  const searchable = (project) => normalize([project.name, project.category, project.secondaryCategory, project.description, ...project.tags, ...project.features].join(' '))
  function matches(project, query = input.value) {
    const terms = queryTerms(query)
    const categoryKey = normalize(activeCategory).replace(/s$/, '')
    const categoryMatch = activeCategory === 'All websites' || normalize(project.category).replace(/s$/, '') === categoryKey || normalize(project.secondaryCategory).replace(/s$/, '') === categoryKey || (categoryKey === 'business website' && normalize(project.secondaryCategory) === 'business website')
    return categoryMatch && (!query.trim() || terms.some((term) => searchable(project).includes(term)))
  }
  function render() {
    const filtered = projects.filter((project) => matches(project))
    grid.innerHTML = filtered.map((project) => `<article class="project-card" data-id="${project.id}"><button class="project-visual" type="button" data-open="${project.id}" aria-label="View details for ${project.name}"><img src="${project.thumbnail}" alt="A preview of ${project.name}" loading="lazy"><span class="project-image-shade"></span><span class="project-number">KF — 0${projects.indexOf(project) + 1}</span><span class="project-status"><i class="bi bi-clock-history"></i> ${project.status}</span><span class="preview-action">Explore project <i class="bi bi-arrow-up-right"></i></span></button><div class="project-meta"><div><span class="project-category">${project.category}</span><h3>${project.name}</h3><p>${project.description}</p></div><button class="project-arrow" type="button" data-open="${project.id}" aria-label="Open ${project.name} details"><i class="bi bi-arrow-up-right"></i></button></div></article>`).join('')
    resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'website' : 'websites'}`
    emptyState.hidden = filtered.length !== 0
    grid.hidden = filtered.length === 0
    categories.forEach((button) => button.classList.toggle('selected', button.dataset.category === activeCategory))
  }
  function updateSuggestions() {
    const query = input.value.trim()
    clearButton.hidden = !query
    if (!query) { suggestionBox.hidden = true; suggestionBox.innerHTML = ''; return }
    const candidates = [...new Set(projects.filter((project) => matches(project)).flatMap((project) => [project.name, project.category, project.secondaryCategory]).filter((item) => normalize(item).includes(normalize(query))))].slice(0, 4)
    suggestionBox.innerHTML = candidates.map((item, index) => `<button class="suggestion-option" type="button" role="option" aria-selected="${index === activeIndex}" data-suggestion="${item.replaceAll('"', '&quot;')}"><i class="bi bi-search"></i><span>${item}</span><i class="bi bi-arrow-up-left suggestion-enter"></i></button>`).join('')
    suggestionBox.hidden = !candidates.length
  }
  function scrollToResults() { document.querySelector('#explore').scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  function chooseSuggestion(value) { input.value = value; activeIndex = -1; suggestionBox.hidden = true; render(); scrollToResults() }
  document.querySelector('.search-form').addEventListener('submit', (event) => { event.preventDefault(); suggestionBox.hidden = true; render(); scrollToResults() })
  input.addEventListener('input', () => { activeIndex = -1; updateSuggestions(); render() })
  input.addEventListener('keydown', (event) => {
    const options = [...suggestionBox.querySelectorAll('.suggestion-option')]
    if (event.key === 'ArrowDown' && options.length) { event.preventDefault(); activeIndex = (activeIndex + 1) % options.length; updateSuggestions() }
    if (event.key === 'ArrowUp' && options.length) { event.preventDefault(); activeIndex = (activeIndex - 1 + options.length) % options.length; updateSuggestions() }
    if (event.key === 'Enter' && activeIndex >= 0 && options[activeIndex]) { event.preventDefault(); chooseSuggestion(options[activeIndex].dataset.suggestion) }
    if (event.key === 'Escape') suggestionBox.hidden = true
  })
  suggestionBox.addEventListener('click', (event) => { const option = event.target.closest('[data-suggestion]'); if (option) chooseSuggestion(option.dataset.suggestion) })
  clearButton.addEventListener('click', () => { input.value = ''; suggestionBox.hidden = true; clearButton.hidden = true; render(); input.focus() })
  document.querySelectorAll('[data-query]').forEach((button) => button.addEventListener('click', () => { input.value = button.dataset.query; input.focus(); suggestionBox.hidden = true; render(); scrollToResults() }))
  categories.forEach((button) => button.addEventListener('click', () => { activeCategory = button.dataset.category; render(); document.querySelector('#project-grid').scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }))
  document.querySelector('#reset-filters').addEventListener('click', () => { activeCategory = 'All websites'; input.value = ''; suggestionBox.hidden = true; render() })
  const modal = document.querySelector('#project-modal')
  function openModal(project) {
    lastFocused = document.activeElement
    modal.querySelector('.modal-image').style.backgroundImage = `url("${project.thumbnail}")`
    modal.querySelector('.modal-category').textContent = `${project.category} · ${project.secondaryCategory}`
    modal.querySelector('#modal-title').textContent = project.name
    modal.querySelector('.modal-description').textContent = project.description
    modal.querySelector('.modal-features').innerHTML = project.features.map((feature) => `<span><i class="bi bi-check2"></i>${feature}</span>`).join('')
    const link = modal.querySelector('.modal-link')
    const note = modal.querySelector('.modal-note')
    if (project.previewUrl) { link.href = project.previewUrl; link.hidden = false; note.hidden = true }
    else { link.hidden = true; note.hidden = false; note.textContent = 'This demonstration is being prepared. Get in touch to learn more.' }
    modal.hidden = false; document.body.classList.add('modal-open'); modal.querySelector('.modal-close').focus()
  }
  function closeModal() { modal.hidden = true; document.body.classList.remove('modal-open'); lastFocused?.focus() }
  grid.addEventListener('click', (event) => { const trigger = event.target.closest('[data-open]'); if (trigger) { const project = projects.find((item) => item.id === trigger.dataset.open); if (project) openModal(project) } })
  modal.querySelector('.modal-close').addEventListener('click', closeModal)
  modal.addEventListener('click', (event) => { if (event.target === modal) closeModal() })
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.hidden) closeModal() })
  const menuButton = document.querySelector('.mobile-menu')
  const mobileNav = document.querySelector('.mobile-nav')
  menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); mobileNav.classList.toggle('open', open); menuButton.innerHTML = `<i class="bi bi-${open ? 'x-lg' : 'list'}"></i>` })
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => { menuButton.setAttribute('aria-expanded', 'false'); mobileNav.classList.remove('open'); menuButton.innerHTML = '<i class="bi bi-list"></i>' }))
  const contactConfig = window.KI_FORGE_CONFIG || {}
  const whatsappLink = document.querySelector('#contact-whatsapp')
  const emailLink = document.querySelector('#contact-email')
  const whatsappPhone = (contactConfig.whatsappPhone || '').replace(/\D/g, '')
  if (whatsappLink && whatsappPhone) {
    whatsappLink.href = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent('Hi Ki Forge, I would love to talk about a website for my business.')}`
    whatsappLink.target = '_blank'
    whatsappLink.rel = 'noreferrer'
    whatsappLink.hidden = false
    whatsappLink.removeAttribute('aria-disabled')
  }
  if (emailLink && contactConfig.contactEmail) {
    emailLink.href = `mailto:${contactConfig.contactEmail}`
    emailLink.textContent = 'Or email us '
    const emailAddress = document.createElement('span')
    emailAddress.textContent = contactConfig.contactEmail
    emailLink.append(emailAddress)
    emailLink.hidden = false
    emailLink.removeAttribute('aria-disabled')
  }
  const socialLinks = document.querySelector('#footer-socials')
  const socialLabels = { instagram: 'Instagram', behance: 'Behance', linkedin: 'LinkedIn' }
  Object.entries(contactConfig.socialLinks || {}).forEach(([platform, url]) => {
    if (!socialLabels[platform] || !/^https:\/\//i.test(url)) return
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noreferrer'
    link.textContent = socialLabels[platform]
    socialLinks.append(link)
  })
  document.querySelector('#copyright-year').textContent = new Date().getFullYear()
  render()
})()
