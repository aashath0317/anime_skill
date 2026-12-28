# Hands one script file to Illustrator. Prints OK, or FAIL with the code and the message. Never closes Illustrator.
param([string]$File, [switch]$Start)
[Console]::OutputEncoding = [Text.Encoding]::UTF8
try {
  try { $ai = [Runtime.InteropServices.Marshal]::GetActiveObject('Illustrator.Application') }
  catch { if ($Start) { $ai = New-Object -ComObject Illustrator.Application } else { throw } }
  $null = $ai.DoJavaScriptFile($File)
  "OK $($ai.Version)"
} catch {
  $e = $_.Exception; while ($e.InnerException) { $e = $e.InnerException }
  "FAIL 0x{0:X8} {1}" -f $e.HResult, ($e.Message -replace '\s+', ' ')
}
exit 0
