<?php

namespace App\Imports;

use Maatwebsite\Excel\Concerns\SkipsUnknownSheets;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class DataImport implements SkipsUnknownSheets, WithMultipleSheets
{
    protected $importId;

    public function __construct($importId = null)
    {
        $this->importId = $importId;
    }

    public function sheets(): array
    {
        return [
            0 => new PesertaImport($this->importId),
        ];
    }

    public function onUnknownSheet($sheetName)
    {
        // Skip unknown sheets silently
    }
}
