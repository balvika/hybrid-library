const logs = [];

class DownloadLog {
  static add({ resourceId, userId }) {
    const log = {
      _id: Date.now().toString(),
      resourceId,
      userId,
      timestamp: new Date().toISOString()
    };
    logs.push(log);
    return log;
  }

  static getAll() {
    return logs;
  }
}

module.exports = DownloadLog;