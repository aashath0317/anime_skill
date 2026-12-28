# Works without Illustrator's script engine. Without -Folder: lists the unsaved documents. With -Folder: saves each of them there as .ai, never over a file.
param([string]$Folder)
[Console]::OutputEncoding = [Text.Encoding]::UTF8
try { $ai = [Runtime.InteropServices.Marshal]::GetActiveObject('Illustrator.Application') } catch { 'Illustrator is not open'; exit 0 }
$names = @(); foreach ($d in $ai.Documents) { if (-not $d.Saved) { $names += $d.Name } }
if (-not $names.Count) { 'nothing unsaved is open'; exit 0 }
foreach ($n in $names) {
  if (-not $Folder) { "unsaved: $n"; continue }
  foreach ($d in $ai.Documents) { if ($d.Name -eq $n) {
    $base = ($n -replace '\.[^.]+$', ''); try { $b = $d.Artboards.Item(1).Name; if ($b -and $b -notmatch '^Artboard') { $base = $b } } catch { }
    $base = $base -replace '[\\/:*?"<>|]', '-'; $f = Join-Path $Folder "$base.ai"; $i = 2; while (Test-Path -LiteralPath $f) { $f = Join-Path $Folder "$base $i.ai"; $i++ }
    try { $d.SaveAs($f); "saved: $f" } catch { "FAIL ${n}: $($_.Exception.Message)" }
    break } }
}
exit 0
