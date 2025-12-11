class DigitalResource {
  constructor({ _id, title, author, format, fileSize, tags = [], downloadCount = 0 }) {
    this._id = _id;
    this.title = title;
    this.author = author;
    this.format = format;
    this.fileSize = fileSize;
    this.tags = tags;
    this.downloadCount = downloadCount;
  }
}

// Простые данные 
const digitalResources = [
  new DigitalResource({
    _id: '1',
    title: 'Война и мир — аудиокнига',
    author: 'Толстой Л.Н.',
    format: 'mp3',
    fileSize: '240MB',
    tags: ['audio', 'classic']
  }),
  new DigitalResource({
    _id: '2',
    title: 'Clean Code — PDF',
    author: 'Robert C. Martin',
    format: 'pdf',
    fileSize: '5.2MB',
    tags: ['programming', 'bestseller']
  })
];

module.exports = { DigitalResource, digitalResources };