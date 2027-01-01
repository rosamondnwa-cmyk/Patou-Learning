(function () {
  const form = document.getElementById('booking-form');
  const note = document.getElementById('booking-note');
  const number = CONTACT.whatsapp.replace(/\D/g, '');
  const email = CONTACT.email.trim();
  form.querySelector('[value="whatsapp"]').disabled = !number;
  form.querySelector('[value="email"]').disabled = !email;
  if (number || email) note.textContent = 'This sends a lesson request to Patou Learning. Your tutor or our team will contact you to confirm the details.';
  document.querySelectorAll('[data-lesson]').forEach(link => link.addEventListener('click', () => {
    form.elements.lesson.value = link.dataset.lesson;
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const via = event.submitter && event.submitter.value;
    const f = form.elements;
    const isDemo = f.lesson.value === 'Free 25-minute demo lesson';
    const text = `Hello Patou Learning! My name is ${f.name.value}.\nLesson: ${f.lesson.value}\nTutor: ${f.tutor.value}\nTimes: ${f.times.value}\nOffer: ${isDemo ? 'Free 25-minute introductory demo; 50% off the first paid individual lesson after the demo.' : 'Please confirm the current lesson or package price and any applicable offer.'}`;
    if (via === 'whatsapp' && number) window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    if (via === 'email' && email) window.location.href = `mailto:${email}?subject=${encodeURIComponent('Lesson request')}&body=${encodeURIComponent(text)}`;
  });
})();
