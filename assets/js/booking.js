(function () {
  const form = document.getElementById('booking-form');
  const note = document.getElementById('booking-note');
  const number = CONTACT.whatsapp.replace(/\D/g, '');
  const email = CONTACT.email.trim();
  form.querySelector('[value="whatsapp"]').disabled = !number;
  form.querySelector('[value="email"]').disabled = !email;
  if (number || email) note.textContent = 'Your message opens ready to send. Press send there to finish.';
  document.querySelectorAll('[data-lesson]').forEach(link => link.addEventListener('click', () => {
    form.elements.lesson.value = link.dataset.lesson;
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const via = event.submitter && event.submitter.value;
    const f = form.elements;
    const text = `Hello Patou Learning! My name is ${f.name.value}.\nLesson: ${f.lesson.value}\nTutor: ${f.tutor.value}\nTimes: ${f.times.value}`;
    if (via === 'whatsapp' && number) window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    if (via === 'email' && email) window.location.href = `mailto:${email}?subject=${encodeURIComponent('Lesson request')}&body=${encodeURIComponent(text)}`;
  });
})();
