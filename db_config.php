<?php
// db_config.php
// Edit these if you changed the default XAMPP MySQL values
define('DB_HOST', '127.0.0.1');
define('DB_USER', 'root');
define('DB_PASS', '');      // default XAMPP root has empty password
define('DB_NAME', 'portal');

function getPDO($useDB = true) {
    $host = DB_HOST;
    $user = DB_USER;
    $pass = DB_PASS;
    $dbname = $useDB ? DB_NAME : null;

    $dsn = $dbname ? "mysql:host=$host;dbname=$dbname;charset=utf8mb4" : "mysql:host=$host;charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ];

    return new PDO($dsn, $user, $pass, $options);
}
