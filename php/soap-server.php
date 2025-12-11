<?php
class LibraryService {
    private $pdo;

    public function __construct() {
        $this->pdo = new PDO(
            'mysql:host=localhost;dbname=library_legacy;charset=utf8',
            'root', '',
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
    }

    public function getBookByInventory($inventory_number) {
        $stmt = $this->pdo->prepare("SELECT * FROM physical_books WHERE inventory_number = ?");
        $stmt->execute([$inventory_number]);
        $book = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$book) {
            return ['error' => "Книга с инв. номером $inventory_number не найдена"];
        }
        return $book;
    }

    public function searchBooksByAuthor($author_name) {
        $stmt = $this->pdo->prepare("SELECT * FROM physical_books WHERE author LIKE ?");
        $stmt->execute(["%$author_name%"]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function registerLoan($inventory_number, $reader_card) {
        // Найти книгу
        $stmt = $this->pdo->prepare("SELECT id, status FROM physical_books WHERE inventory_number = ?");
        $stmt->execute([$inventory_number]);
        $book = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$book) {
            return ['success' => false, 'message' => "Книга не найдена"];
        }
        if ($book['status'] !== 'available') {
            return ['success' => false, 'message' => "Книга уже выдана или недоступна"];
        }

        // Создать запись в physical_loans
        $stmt = $this->pdo->prepare("
            INSERT INTO physical_loans (book_id, reader_card, date_taken) 
            VALUES (?, ?, CURDATE())
        ");
        $stmt->execute([$book['id'], $reader_card]);
        $loan_id = $this->pdo->lastInsertId();

        // Обновить статус книги
        $stmt = $this->pdo->prepare("UPDATE physical_books SET status = 'borrowed' WHERE id = ?");
        $stmt->execute([$book['id']]);

        return [
            'success' => true,
            'message' => "Книга успешно выдана читателю $reader_card",
            'loan_id' => (int)$loan_id,
            'inventory_number' => $inventory_number,
            'date_taken' => date('Y-m-d')
        ];
    }

    public function returnBook($inventory_number) {
        $stmt = $this->pdo->prepare("
            SELECT b.id, b.status, l.id as loan_id
            FROM physical_books b
            LEFT JOIN physical_loans l ON l.book_id = b.id AND l.date_returned IS NULL
            WHERE b.inventory_number = ?
        ");
        $stmt->execute([$inventory_number]);
        $book = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$book) {
            return ['success' => false, 'message' => "Книга не найдена"];
        }
        if ($book['status'] !== 'borrowed') {
            return ['success' => false, 'message' => "Книга не в статусе 'borrowed'"];
        }
        if (!$book['loan_id']) {
            return ['success' => false, 'message' => "Активная выдача не найдена"];
        }

        // Вернуть
        $stmt = $this->pdo->prepare("UPDATE physical_loans SET date_returned = CURDATE() WHERE id = ?");
        $stmt->execute([$book['loan_id']]);

        $stmt = $this->pdo->prepare("UPDATE physical_books SET status = 'available' WHERE id = ?");
        $stmt->execute([$book['id']]);

        return ['success' => true, 'message' => "Книга возвращена"];
    }
}

// Настройка SOAP-сервера
$options = ['uri' => 'urn:LibraryService'];
$server = new SoapServer(null, $options);
$server->setClass('LibraryService');
$server->handle();
?>