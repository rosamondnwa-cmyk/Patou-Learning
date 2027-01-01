(function () {
  const form = document.getElementById('booking-form');
  if (!form) return;
  const note = document.getElementById('booking-note');
  const number = CONTACT.whatsapp.replace(/\\D/g, '');
  const email = CONTACT.email.trim();
  const whatsappButton = form.querySelector('[value="whatsapp"]');
  const emailButton = form.querySelector('[value="email"]');
  whatsappButton.disabled = !number;
  emailButton.disabled = !email;
  if (number || email) note.textContent = 'Your request will be sent to Patou Learning. We will review your goals and preferred tutor, then contact you to discuss availability. Your request is not a confirmed booking.';
  const requestedTutor = new URLSearchParams(window.location.search).get('tutor');
  if (requestedTutor && Array.from(form.elements.tutor.options).some(option => option.value === requestedTutor || option.textContent === requestedTutor)) {
    form.elements.tutor.value = requestedTutor;
  }
  document.querySelectorAll('[data-lesson]').forEach(link => link.addEventListener('click', () => {
    form.elements.lesson.value = link.dataset.lesson;
  }));
  document.querySelectorAll('[data-tutor]').forEach(link => link.addEventListener('click', () => {
    form.elements.tutor.value = link.dataset.tutor;
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const via = event.submitter && event.submitter.value;
    const f = form.elements;
    const goals = Array.from(form.querySelectorAll('input[name="goals"]:checked')).map(item => item.value);
    const text = [
      'Hello Patou Learning! I would like to request a lesson.',
      'Name: ' + f.name.value,
      'Email: ' + f.email.value,
      'Language: ' + f.language.value,
      'Current level: ' + f.level.value,
      'Lesson: ' + f.lesson.value,
      'Preferred tutor: ' + f.tutor.value,
      'Learning goals: ' + (goals.length ? goals.join(', ') : 'Not selected'),
      'More about my goals: ' + f.goals_detail.value,
      'Preferred days/times and time zone: ' + f.times.value,
      'Additional notes: ' + (f.notes.value || 'None'),
      'Offer: ' + (f.lesson.value === 'Free 25-minute demo lesson' ? 'Free 25-minute introductory demo; 50% off the first paid individual lesson after the demo.' : 'Please confirm the current lesson or package price and any applicable offer.'),
      'Please contact me to confirm availability. I understand this is a request, not a confirmed booking.'
    ].join('\\n');
    if (via === 'whatsapp' && number) window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    if (via === 'email' && email) window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Patou Learning lesson request') + '&body=' + encodeURIComponent(text);
  });
})();