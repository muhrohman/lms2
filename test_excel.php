<?php

ini_set('memory_limit', '1024M');
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

use Illuminate\Contracts\Console\Kernel;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\IOFactory;

$spreadsheet = IOFactory::load('temp_sheet.xlsx');
$worksheet = $spreadsheet->getActiveSheet();
$highestColumn = $worksheet->getHighestColumn();
$highestColumnIndex = Coordinate::columnIndexFromString($highestColumn);

$headers = [];
for ($col = 1; $col <= $highestColumnIndex; $col++) {
    $value = $worksheet->getCellByColumnAndRow($col, 1)->getValue();
    if (! empty($value)) {
        $headers[] = $value;
    }
}

echo "Columns in excel:\n";
print_r($headers);
