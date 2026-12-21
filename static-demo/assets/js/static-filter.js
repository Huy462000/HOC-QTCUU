'use strict';

// Bộ lọc cho bản demo tĩnh, làm giống TourRepository::search() ở bản PHP.
(() => {
  const { tours, priceRanges } = JSON.parse(document.getElementById('filterData').textContent);
  const params = new URLSearchParams(location.search);
  const form = document.querySelector('.filter-form');
  const grid = document.querySelector('.listing .tour-grid');
  const cards = [...grid.children];

  const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();

  // Điền lại lựa chọn vào form; giá trị lạ sẽ bị bỏ qua.
  ['q', 'location', 'days', 'price', 'from', 'to'].forEach((name) => {
    const field = form.elements[name];
    field.value = params.get(name) ?? '';
    if (field.selectedIndex === -1) field.value = '';
  });
  const levels = params.getAll('level[]').filter(Boolean);
  const levelInputs = [...form.querySelectorAll('[name="level[]"]')];
  levelInputs.forEach((input) => { input.checked = levels.includes(input.value); });

  const keyword = normalize(form.elements.q.value);
  const place = form.elements.location.value;
  const days = Number(form.elements.days.value);
  const range = priceRanges[form.elements.price.value];
  const from = form.elements.from.value;
  const to = form.elements.to.value;
  const checkedLevels = levelInputs.filter((input) => input.checked).map((input) => input.value);

  if (keyword || place || days || range || from || to || checkedLevels.length) {
    const clear = document.createElement('a');
    clear.className = 'btn btn-outline-primary';
    clear.href = 'tours.html';
    clear.textContent = 'Xóa bộ lọc';
    form.append(clear);
  }

  const status = document.querySelector('.result-bar [role="status"]');
  const showMessage = (title, text) => {
    const box = document.createElement('div');
    box.className = 'empty-state';
    const heading = document.createElement('h2');
    const paragraph = document.createElement('p');
    heading.textContent = title;
    paragraph.textContent = text;
    box.append(heading, paragraph);
    grid.replaceWith(box);
  };

  if (from && to && from > to) {
    status.textContent = 'Chưa thể lọc tour';
    showMessage('Kiểm tra lại ngày', '"Đến ngày" phải bằng hoặc sau "Từ ngày". Vui lòng chọn lại.');
    return;
  }

  let count = 0;
  tours.forEach((tour, index) => {
    const isMatch = tour.text.includes(keyword)
      && (!checkedLevels.length || checkedLevels.includes(tour.level))
      && (!place || tour.places.includes(place))
      && (!days || tour.days === days)
      && (!range || (tour.price >= range.min && tour.price <= range.max))
      && ((!from && !to) || tour.dates.some((date) => (!from || date >= from) && (!to || date <= to)));
    cards[index].hidden = !isMatch;
    if (isMatch) count += 1;
  });
  status.innerHTML = `<strong>${count}</strong> tour phù hợp`;
  if (count === 0) {
    showMessage('Không tìm thấy tour phù hợp', 'Hãy thử bỏ bớt điều kiện hoặc chọn khoảng ngày rộng hơn.');
  }
})();
