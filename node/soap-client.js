const axios = require('axios');

// Простой SOAP-клиент 
function buildSoapEnvelope(method, params) {
  const paramXml = Object.entries(params).map(([k, v]) => `<${k}>${v}</${k}>`).join('');
  return `
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <${method} xmlns="urn:LibraryService">
      ${paramXml}
    </${method}>
  </soap:Body>
</soap:Envelope>
  `.trim();
}

async function callSoap(method, params = {}) {
  try {
    const xml = buildSoapEnvelope(method, params);
    const res = await axios.post(
      'http://localhost/hybrid-library/php/soap-server.php',
      xml,
      {
        headers: {
          'Content-Type': 'text/xml',
          'SOAPAction': ''
        }
      }
    );

    // Извлекаем данные из XML вручную 
    const body = res.data;
    const successMatch = body.match(/<success>(.*?)<\/success>/);
    const messageMatch = body.match(/<message>(.*?)<\/message>/);
    const loanIdMatch = body.match(/<loan_id>(.*?)<\/loan_id>/);

    const result = {
      success: successMatch ? successMatch[1] === 'true' : false,
      message: messageMatch ? messageMatch[1] : 'Неизвестная ошибка',
      loan_id: loanIdMatch ? parseInt(loanIdMatch[1]) : null
    };

    if (!result.success) {
      throw new Error(result.message);
    }

    return result;
  } catch (err) {
    console.error('SOAP Error:', err.message);
    throw new Error(`SOAP call ${method} failed: ${err.message}`);
  }
}

module.exports = { callSoap };