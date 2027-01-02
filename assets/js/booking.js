(function () {
  const form = document.getElementById('booking-form');
  const dialog = document.getElementById('book');
  if (!form || !dialog) return;

  const note = document.getElementById('booking-note');
  const closeButton = dialog.querySelector('.booking-dialog-close');
  const whatsappButton = form.querySelector('[value="whatsapp"]');
  const emailButton = form.querySelector('[value="email"]');
  const requestedTutor = new URLSearchParams(window.location.search).get('tutor');

  const contactDetails = typeof CONTACT !== 'undefined' ? CONTACT : {};
  const number = (contactDetails.whatsapp || '').replace(/\D/g, '');
  const email = (contactDetails.email || '').trim();

  if (whatsappButton) whatsappButton.disabled = !number;
  if (emailButton) emailButton.disabled = !email;
  if (note) {
    note.textContent = 'Your request is not a confirmed booking. Tutor schedules can differ, so the Patou Learning team will check availability and contact you to confirm a time.';
  }

  function setSelection(link) {
    const tutor = link.dataset.tutor;
    const lesson = link.dataset.lesson;
    if (tutor && form.elements.tutor) {
      const option = Array.from(form.elements.tutor.options).find(item =>
        item.value === tutor || item.textContent.trim() === tutor
      );
      if (option) form.elements.tutor.value = option.value;
    }
    if (lesson && form.elements.lesson) {
      const option = Array.from(form.elements.lesson.options).find(item =>
        item.value === lesson || item.textContent.trim() === lesson
      );
      if (option) form.elements.lesson.value = option.value;
    }
  }

  function openBooking(link) {
    if (link) setSelection(link);
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    form.elements.name?.focus();
  }

  document.querySelectorAll('a[href="#book"]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      openBooking(link);
    });
  });

  if (requestedTutor && form.elements.tutor) {
    const option = Array.from(form.elements.tutor.options).find(item =>
      item.value === requestedTutor || item.textContent.trim() === requestedTutor
    );
    if (option) form.elements.tutor.value = option.value;
  }

  // Tutor profile pages link back to index.html#book; open the dialog on arrival.
  if (window.location.hash === '#book') {
    openBooking();
  }

  closeButton?.addEventListener('click', () => {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const via = event.submitter?.value;
    const fields = form.elements;
    const message = [
      'Hello Patou Learning! I would like to request a lesson.',
      'Name: ' + fields.name.value.trim(),
      'Email: ' + fields.email.value.trim(),
      'Preferred tutor: ' + fields.tutor.value,
      'Lesson: ' + fields.lesson.value,
      'Preferred days/times and time zone: ' + fields.times.value.trim(),
      'Learning goals: ' + (fields.goals_detail.value.trim() || 'Not specified'),
      'Please check the tutor availability and contact me to confirm a suitable time. I understand this is a request, not a confirmed booking.'
    ].join('\n');

    if (via === 'whatsapp' && number) {
      window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
      if (typeof dialog.close === 'function') dialog.close();
    } else if (via === 'email' && email) {
      window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Patou Learning lesson request') + '&body=' + encodeURIComponent(message);
    }
  });
})();
