<!DOCTYPE html>
<html>
<head><title>Admin Panel (SOAP)</title></head>
<body>
<h2>Тест SOAP-методов</h2>

<form method="post">
  <h3>Выдать книгу</h3>
  Инв. номер: <input name="inv" value="LIB-2024-001"><br>
  Чит. билет: <input name="card" value="R-12345"><br>
  <input type="submit" name="action" value="registerLoan">
</form>

<?php
if ($_POST && isset($_POST['action'])) {
    $client = new SoapClient(null, [
        'location' => 'http://localhost/hybrid-library/php/soap-server.php',
        'uri' => 'http://localhost/hybrid-library/php/',
        'trace' => 1
    ]);

    try {
        if ($_POST['action'] === 'registerLoan') {
            $res = $client->registerLoan($_POST['inv'], $_POST['card']);
        }
        echo "<pre>" . htmlspecialchars(print_r($res, true)) . "</pre>";
    } catch (Exception $e) {
        echo "<pre style='color:red'>Ошибка: " . $e->getMessage() . "</pre>";
        echo "<details><summary>Request/Response</summary>";
        echo "<p><b>Request:</b><br><pre>" . htmlspecialchars($client->__getLastRequest()) . "</pre></p>";
        echo "<p><b>Response:</b><br><pre>" . htmlspecialchars($client->__getLastResponse()) . "</pre></p>";
        echo "</details>";
    }
}
?>
</body>
</html>