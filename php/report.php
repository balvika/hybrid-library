<?php
header('Content-Type: application/xml; charset=utf-8');

$pdo = new PDO('mysql:host=localhost;dbname=library_legacy;charset=utf8', 'root', '');
$stmt = $pdo->prepare("
    SELECT 
        b.inventory_number, b.title, b.author,
        l.reader_card, l.date_taken,
        CURDATE() AS today,
        DATEDIFF(CURDATE(), l.date_taken) AS days_borrowed
    FROM physical_loans l
    JOIN physical_books b ON b.id = l.book_id
    WHERE l.date_returned IS NULL
      AND DATEDIFF(CURDATE(), l.date_taken) > 14
");
$stmt->execute();
$overdue = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Генерируем XML 
$xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
$xml .= '<?xml-stylesheet type="text/xsl" href="report.xsl"?>' . "\n";
$xml .= "<report>\n";
$xml .= "  <overdue_books count=\"" . count($overdue) . "\">\n";

foreach ($overdue as $row) {
    $xml .= "    <book>\n";
    $xml .= "      <inventory_number>" . htmlspecialchars($row['inventory_number']) . "</inventory_number>\n";
    $xml .= "      <title>" . htmlspecialchars($row['title']) . "</title>\n";
    $xml .= "      <author>" . htmlspecialchars($row['author']) . "</author>\n";
    $xml .= "      <reader_card>" . htmlspecialchars($row['reader_card']) . "</reader_card>\n";
    $xml .= "      <date_taken>" . $row['date_taken'] . "</date_taken>\n";
    $xml .= "      <days_borrowed>" . $row['days_borrowed'] . "</days_borrowed>\n";
    $xml .= "    </book>\n";
}

$xml .= "  </overdue_books>\n";
$xml .= "</report>";

echo $xml;
?>