// Утилита для вызова API
const api = async (path, opts = {}) => {
  const url = `http://localhost:3000${path}`;
  const res = await fetch(url, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...opts.headers }
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return res.json();
};

// Переключение вкладок
document.querySelectorAll('nav button').forEach(btn => {
  btn.addEventListener('click', () => {
    // Убираем active с кнопок и секций
    document.querySelectorAll('nav button, .tab-content').forEach(el => {
      el.classList.remove('active', 'active-tab');
    });
    // Добавляем активный класс
    btn.classList.add('active-tab');
    const sectionId = btn.id.replace('tab-', 'section-');
    document.getElementById(sectionId).classList.add('active');
  });
});

// Физические книги 
document.getElementById('btn-load-physical').onclick = async () => {
  const list = document.getElementById('physical-list');
  try {
    const books = await api('/api/physical/books');
    const html = books.map(b => 
      `<div class="book status-${b.status}">
        <strong>${b.title}</strong><br>
        Автор: ${b.author}<br>
        Инв. №: <code>${b.inventory_number}</code> | Статус: <b style="color:${b.status==='available'?'green':'red'}">${b.status}</b>
      </div>`
    ).join('');
    list.innerHTML = html || '<p>Нет книг</p>';
  } catch (e) {
    list.innerHTML = `<pre style="color:red">Ошибка загрузки: ${e.message}</pre>`;
  }
};

document.getElementById('btn-issue').onclick = async () => {
  const inv = document.getElementById('input-inv').value.trim();
  const card = document.getElementById('input-card').value.trim();
  const resDiv = document.getElementById('issue-result');

  if (!inv || !card) {
    return resDiv.innerHTML = `<p style="color:red">⚠️ Заполните инв. номер и чит. билет</p>`;
  }

  try {
    const result = await api('/api/physical/loan', {
      method: 'POST',
      body: JSON.stringify({ inventory_number: inv, reader_card: card })
    });

    const color = result.success ? 'green' : 'red';
    resDiv.innerHTML = `<pre style="color:${color}">${icon} ${result.message}</pre>`;

    if (result.success) {
      // Обновим список
      document.getElementById('btn-load-physical').click();
    }
  } catch (e) {
    resDiv.innerHTML = `<pre style="color:red">API-ошибка: ${e.message}</pre>`;
  }
};

// Цифровые ресурсы 
document.getElementById('btn-load-digital').onclick = async () => {
  const list = document.getElementById('digital-list');
  try {
    const resources = await api('/api/digital/resources');
    const html = resources.map(r => 
      `<div class="resource">
        <strong>${r.title}</strong><br>
        Автор: ${r.author}<br>
        Формат: ${r.format} | Размер: ${r.fileSize}<br>
        Скачиваний: <b>${r.downloadCount || 0}</b><br>
        <button onclick="downloadResource('${r._id}')">Скачать</button>
      </div>`
    ).join('');
    list.innerHTML = html || '<p>Нет цифровых ресурсов</p>';
  } catch (e) {
    list.innerHTML = `<pre style="color:red">Ошибка: ${e.message}</pre>`;
  }
};

// Глобальная функция для скачивания 
window.downloadResource = async (id) => {
  try {
    const res = await api('/api/digital/download', {
      method: 'POST',
      body: JSON.stringify({ resourceId: id })
    });
    alert(`✅ "${res.resource.title}" скачана! Всего: ${res.downloadCount} раз`);
    document.getElementById('btn-load-digital').click(); // обновить список
  } catch (e) {
    alert(`Ошибка: ${e.message}`);
  }
};