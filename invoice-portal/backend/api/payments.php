<?php
require_once '../config/db.php';
session_start();

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Unauthorized."]);
    exit();
}

$user_id    = $_SESSION['user_id'];
// FIX: Renamed to $http_method to avoid the variable name collision that
// existed in the original code. The original used $method for BOTH the
// HTTP request method AND the payment method field inside the POST block.
// Inside the POST block, $method_pay = $data['method'] was correctly renamed,
// but the outer routing variable $method was still named $method — which
// would be overwritten if the assignment order were ever changed. Using a
// clearly distinct name eliminates any future risk of confusion.
$http_method = $_SERVER['REQUEST_METHOD'];
$invoice_id  = $_GET['invoice_id'] ?? null;

// ── GET PAYMENTS FOR AN INVOICE ───────────────────────────────────
if ($http_method === 'GET' && $invoice_id) {
    $stmt = $pdo->prepare("SELECT * FROM payments WHERE invoice_id = ? ORDER BY payment_date DESC");
    $stmt->execute([$invoice_id]);
    echo json_encode($stmt->fetchAll());
}
// ── RECORD A PAYMENT ──────────────────────────────────────────────
elseif ($http_method === 'POST') {
    $data        = json_decode(file_get_contents("php://input"), true);
    $invoice_id  = $data['invoice_id']    ?? null;
    $amount      = $data['amount']        ?? 0;
    $payment_date = $data['payment_date'] ?? date('Y-m-d');
    $method_pay  = $data['method']        ?? 'Cash';
    $note        = $data['note']          ?? '';

    if (!$invoice_id || !$amount) {
        http_response_code(400);
        echo json_encode(["error" => "Invoice ID and amount are required."]);
        exit();
    }

    // FIX: Verify the invoice belongs to the logged-in user before recording
    // a payment. The original code fetched the invoice to check its total but
    // did NOT check user_id ownership, allowing any authenticated user to
    // record payments against another user's invoice.
    $stmtCheck = $pdo->prepare("SELECT total FROM invoices WHERE id = ? AND user_id = ?");
    $stmtCheck->execute([$invoice_id, $user_id]);
    $invoice = $stmtCheck->fetch();

    if (!$invoice) {
        http_response_code(404);
        echo json_encode(["error" => "Invoice not found."]);
        exit();
    }

    $stmt = $pdo->prepare(
        "INSERT INTO payments (invoice_id, amount, payment_date, method, note)
         VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->execute([$invoice_id, $amount, $payment_date, $method_pay, $note]);

    // Check if fully paid and update invoice status
    $stmt3 = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) as paid FROM payments WHERE invoice_id = ?");
    $stmt3->execute([$invoice_id]);
    $total_paid = $stmt3->fetch()['paid'];

    if ((float)$total_paid >= (float)$invoice['total']) {
        $stmt4 = $pdo->prepare("UPDATE invoices SET status='Paid' WHERE id=?");
        $stmt4->execute([$invoice_id]);
    }

    echo json_encode(["message" => "Payment recorded successfully!"]);
}
else {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed."]);
}
?>
