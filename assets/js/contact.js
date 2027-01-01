// YOUR CONTACT DETAILS. Fill in one or both, between the quotes.
const CONTACT = {
  whatsapp: "237654265957", // country code + number, digits only
  email: "patoulearning@gmail.com"
};


// Keep general platform enquiries separate from lesson booking requests.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const note = document.getElementById('contact-note');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const f = form.elements;
    const address = (CONTACT.email || '').trim();
    if (!address) {
      note.textContent = 'Our contact email is not configured yet. Please try again later.';
      return;
    }
    const subject = 'Patou Learning enquiry: ' + f.topic.value;
    const body = 'Name: ' + f.name.value + '\nEmail: ' + f.email.value + '\nTopic: ' + f.topic.value + '\n\n' + f.message.value;
    window.location.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Your email app should open with your message ready. Please press Send there.';
  });
});
