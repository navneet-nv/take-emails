const form = document.getElementById('signup-form');
const emailInput = document.getElementById('email');
const messageEl = document.getElementById('message');
const countEl = document.getElementById('count');

const updateCount = async () => {
  try {
    const res = await fetch('/count');
    if (!res.ok) throw new Error('Unable to load count');
    const data = await res.json();
    countEl.textContent = `Signed up: ${data.count} / ${data.max} testers.`;
    if (data.count >= data.max) {
      form.querySelector('button').disabled = true;
      messageEl.textContent = 'Signup is full. Thanks for your interest!';
    }
  } catch (error) {
    countEl.textContent = 'Unable to load signup count.';
    console.error(error);
  }
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  if (!email) {
    messageEl.textContent = 'Please enter your email address.';
    return;
  }

  const button = form.querySelector('button');
  button.disabled = true;
  messageEl.textContent = 'Saving your email...';

  try {
    const res = await fetch('/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    if (!data.success) {
      messageEl.textContent = data.message || 'Unable to save your email.';
      messageEl.style.color = '#f87171';
    } else {
      messageEl.textContent = data.message;
      messageEl.style.color = '#a5b4fc';
      emailInput.value = '';
    }
    if (data.count !== undefined) {
      countEl.textContent = `Signed up: ${data.count} / ${data.max} testers.`;
      if (data.count >= data.max) {
        button.disabled = true;
      }
    }
  } catch (error) {
    messageEl.textContent = 'An error occurred. Please try again.';
    messageEl.style.color = '#f87171';
    console.error(error);
  } finally {
    button.disabled = false;
  }
});

updateCount();
