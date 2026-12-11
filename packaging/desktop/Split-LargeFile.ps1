param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [Parameter(Mandatory = $true)][string]$OutputDirectory,
  [long]$ChunkBytes = 1900000000
)

$ErrorActionPreference = "Stop"
if ($ChunkBytes -ge 2147483648) { throw "GitHub release asset parçaları 2 GiB'den küçük olmalı." }
$sourcePath = [System.IO.Path]::GetFullPath($InputPath)
if (-not (Test-Path -LiteralPath $sourcePath -PathType Leaf)) { throw "Girdi dosyası bulunamadı: $sourcePath" }
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$fileName = [System.IO.Path]::GetFileName($sourcePath)
$input = [System.IO.File]::OpenRead($sourcePath)
$buffer = New-Object byte[] (8 * 1024 * 1024)
$partNumber = 1
try {
  while ($input.Position -lt $input.Length) {
    $partPath = Join-Path $OutputDirectory ("{0}.part{1:D2}" -f $fileName, $partNumber)
    $output = [System.IO.File]::Create($partPath)
    $remaining = [Math]::Min([long]$ChunkBytes, $input.Length - $input.Position)
    try {
      while ($remaining -gt 0) {
        $wanted = [int][Math]::Min([long]$buffer.Length, $remaining)
        $read = $input.Read($buffer, 0, $wanted)
        if ($read -le 0) { throw "Dosya okunurken beklenmedik son: $sourcePath" }
        $output.Write($buffer, 0, $read)
        $remaining -= $read
      }
    } finally {
      $output.Dispose()
    }
    Write-Host ("Oluşturuldu: {0} ({1:N0} bayt)" -f $partPath, (Get-Item -LiteralPath $partPath).Length)
    $partNumber++
  }
} finally {
  $input.Dispose()
}
