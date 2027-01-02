document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('tutor-application-form');
  if (!form) return;
  const note = document.getElementById('application-note');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const f = form.elements;
    const subject = 'Tutor application - ' + f.name.value.trim();
    const body = [
      'TUTOR APPLICATION',
      '',
      'Full name: ' + f.name.value,
      'Email: ' + f.email.value,
      'Country / location: ' + f.location.value,
      'Languages: ' + f.languages.value,
      'Subjects: ' + f.subjects.value,
      'Highest qualification: ' + f.qualification.value,
      'Teaching experience: ' + f.experience.value,
      'Teaching approach: ' + f.approach.value,
      'Availability and time zone: ' + f.availability.value,
      'CV / profile link: ' + (f.cv.value || 'Not provided'),
      'Additional information: ' + (f.extra.value || 'None')
    ].join('\\n');
    window.location.href = 'mailto:info@patoulearning.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Your email app should open with your application ready. Please press Send to complete your application.';
  });
});
