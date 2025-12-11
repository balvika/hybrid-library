<?php
header('Content-Type: application/json; charset=utf8');

// Только POST-запросы
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$inventory_number = trim($input['inventory_number'] ?? '');
$reader_card = trim($input['reader_card'] ?? '');

if (!$inventory_number || !$reader_card) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'inventory_number и reader_card обязательны']);
    exit;
}

// Подключаемся к БД
$pdo = new PDO('mysql:host=localhost;dbname=library_legacy;charset=utf8', 'root', '');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

try {
    // Найти книгу
    $stmt = $pdo->prepare("SELECT id, status FROM physical_books WHERE inventory_number = ?");
    $stmt->execute([$inventory_number]);
    $book = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$book) {
        throw new Exception("Книга не найдена");
    }
    if ($book['status'] !== 'available') {
        throw new Exception("Книга уже выдана или недоступна");
    }

    // Выдать
    $stmt = $pdo->prepare("INSERT INTO physical_loans (book_id, reader_card, date_taken) VALUES (?, ?, CURDATE())");
    $stmt->execute([$book['id'], $reader_card]);
    $loan_id = $pdo->lastInsertId();

    $stmt = $pdo->prepare("UPDATE physical_books SET status = 'borrowed' WHERE id = ?");
    $stmt->execute([$book['id']]);

    echo json_encode([
        'success' => true,
        'message' => "Книга $inventory_number выдана читателю $reader_card",
        'loan_id' => (int)$loan_id
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>