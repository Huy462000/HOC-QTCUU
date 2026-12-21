'use strict';

// Animation khi scroll cho mọi section nằm dưới màn hình đầu tiên.
const revealObserver = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
    entry.target.classList.remove('is-waiting');
    revealObserver.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('main section:not(.hero)').forEach((section) => {
  if (section.getBoundingClientRect().top > window.innerHeight * 0.9) {
    section.classList.add('is-waiting');
    revealObserver.observe(section);
  }
});

// Hộp đặt tour: chỉ tính tạm để hiển thị, máy chủ phải tính lại khi tạo đơn.
const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  const departure = document.getElementById('departure');
  const people = document.getElementById('people');
  const message = document.getElementById('bookingMessage');
  const formatPrice = (amount) => amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';

  const update = () => {
    const seats = Number(departure.selectedOptions[0].dataset.seats);
    const count = Math.min(Math.max(Math.trunc(Number(people.value)) || 1, 1), seats);
    const price = Number(bookingForm.querySelector('[name="ticket"]:checked').dataset.price);

    people.max = seats;
    people.value = count;
    bookingForm.querySelector('[data-step="-1"]').disabled = count <= 1;
    bookingForm.querySelector('[data-step="1"]').disabled = count >= seats;
    document.getElementById('seatHint').textContent = `Đợt này còn ${seats} chỗ`;
    document.getElementById('total').textContent = formatPrice(price * count);
    message.hidden = true;
  };

  bookingForm.addEventListener('change', update);
  bookingForm.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => {
      people.value = Number(people.value) + Number(button.dataset.step);
      update();
    });
  });
  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
    message.hidden = false;
  });
  update();

  // Ẩn thanh dưới đáy khi hộp đặt tour đã hiện trên màn hình.
  const mobileBooking = document.getElementById('mobileBooking');
  new IntersectionObserver(([entry]) => {
    mobileBooking.classList.toggle('is-hidden', entry.isIntersecting);
  }).observe(document.getElementById('dat-tour'));
}

// Đánh dấu tab của phần đang xem.
const tabs = [...document.querySelectorAll('.tour-tabs a')];
if (tabs.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
      tabs.forEach((tab) => tab.classList.toggle('active', tab.hash === `#${entry.target.id}`));
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  tabs.forEach((tab) => observer.observe(document.querySelector(tab.hash)));
}
