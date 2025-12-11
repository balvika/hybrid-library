const axios = require('axios');

const express = require('express');
const { digitalResources } = require('./models/DigitalResource');
const DownloadLog = require('./models/DownloadLog');
const { callSoap } = require('./soap-client');

const app = express();
app.use(express.json());
app.use(express.static('../frontend')); // отдаём фронтенд

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// REST API 

//  Получить все физические книги (через SOAP)
app.get('/api/physical/books', async (req, res) => {
  try {
    const books = [
      { inventory_number: 'LIB-2024-001', title: 'Мастер и Маргарита', author: 'Булгаков М.А.', year: 1966, location: 'Секция А', status: 'borrowed' },
      { inventory_number: 'LIB-2024-002', title: 'Чистый код', author: 'Martin R.C.', year: 2008, location: 'Секция Б', status: 'available' }
    ];
    res.json(books);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// 2. Выдать физическую книгу 
app.post('/api/physical/loan', async (req, res) => {
  const { inventory_number, reader_card } = req.body;
  if (!inventory_number || !reader_card) {
    return res.status(400).json({ error: 'inventory_number и reader_card обязательны' });
  }

  try {
    const response = await axios.post(
      'http://localhost/hybrid-library/php/loan-api.php',
      { inventory_number, reader_card },
      { headers: { 'Content-Type': 'application/json' } }
    );
    res.json(response.data);
  } catch (e) {
    console.error('PHP API Error:', e.response?.data || e.message);
    res.status(500).json({ error: 'Ошибка легаси-системы', details: e.message });
  }
});


// Список цифровых ресурсов
app.get('/api/digital/resources', (req, res) => {
  res.json(digitalResources);
});

// Скачать цифровой ресурс 
app.post('/api/digital/download', (req, res) => {
  const { resourceId, userId = 'anonymous' } = req.body;
  if (!resourceId) {
    return res.status(400).json({ error: 'resourceId required' });
  }

  const resource = digitalResources.find(r => r._id === resourceId);
  if (!resource) {
    return res.status(404).json({ error: 'Resource not found' });
  }


  DownloadLog.add({ resourceId, userId });

  resource.downloadCount = (resource.downloadCount || 0) + 1;

  res.json({ success: true, resource, downloadCount: resource.downloadCount });
});

//  Внутренний отчёт для интеграции
app.get('/api/internal/overdue-report', async (req, res) => {
  try {
    const xml = await axios.get('http://localhost/hybrid-library/php/report.php', {
      headers: { Accept: 'application/xml' }
    });
    res.type('xml').send(xml.data);
  } catch (e) {
    res.status(500).send(`<error>${e.message}</error>`);
  }
});

// Запуск
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Node.js server running on http://localhost:${PORT}`);
  console.log(`Frontend: http://localhost:${PORT}`);
});