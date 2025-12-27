document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');

  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    try {
      const resp = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      });
      if (resp.ok) {
        feedback.textContent = 'Thanks — message sent!';
        feedback.hidden = false;
        form.reset();
      } else {
        const json = await resp.json();
        feedback.textContent = json.error || 'An error occurred. Please try again later.';
        feedback.hidden = false;
      }
    } catch (err) {
      feedback.textContent = 'Network error — please try again.';
      feedback.hidden = false;
    }
  });
});