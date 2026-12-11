param(
  [Parameter(Mandatory = $true)][string]$FileName
)

$ErrorActionPreference = "Stop"
$outputPath = [System.IO.Path]::GetFullPath($FileName)
$directory = [System.IO.Path]::GetDirectoryName($outputPath)
$baseName = [System.IO.Path]::GetFileName($outputPath)
$parts = @(Get-ChildItem -LiteralPath $directory -Filter "$baseName.part*" -File | Sort-Object Name)
if ($parts.Count -eq 0) { throw "${baseName}.part01 biçiminde parça bulunamadı." }

$expected = 1
foreach ($part in $parts) {
  $expectedName = "{0}.part{1:D2}" -f $baseName, $expected
  if ($part.Name -ne $expectedName) { throw "Parça eksik veya sırası yanlış. Beklenen: $expectedName; bulunan: $($part.Name)" }
  $expected++
}

$output = [System.IO.File]::Create($outputPath)
try {
  foreach ($part in $parts) {
    $input = [System.IO.File]::OpenRead($part.FullName)
    try { $input.CopyTo($output) } finally { $input.Dispose() }
  }
} finally {
  $output.Dispose()
}
Write-Host "Birleştirme tamamlandı: $outputPath ($((Get-Item -LiteralPath $outputPath).Length) bayt)"
