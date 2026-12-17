# Miniaturas livianas para las tarjetas de la galería (el visor grande sigue usando la original).
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File miniaturas.ps1 -Carpeta "<proyecto>\imagenes\landing" [-Patron "g*"] [-Ancho 880] [-Calidad 84]
param(
  [Parameter(Mandatory = $true)][string]$Carpeta,
  [string]$Patron = 'g*',
  [int]$Ancho = 880,
  [int]$Calidad = 84
)
Add-Type -AssemblyName PresentationCore
$out = Join-Path $Carpeta 'mini'
New-Item -ItemType Directory -Force $out | Out-Null
$files = Get-ChildItem -LiteralPath $Carpeta -File | Where-Object { $_.BaseName -like $Patron -and $_.Extension -match '^\.(webp|png|jpe?g)$' }
if (-not $files) { Write-Output "No encontré imágenes que coincidan con '$Patron' en $Carpeta"; exit 1 }
foreach ($f in $files) {
  $frame = [Windows.Media.Imaging.BitmapDecoder]::Create((New-Object Uri $f.FullName), 'None', 'OnLoad').Frames[0]
  $scale = [Math]::Min(1.0, $Ancho / $frame.PixelWidth)
  $src = $frame
  if ($scale -lt 1) { $src = New-Object Windows.Media.Imaging.TransformedBitmap($frame, (New-Object Windows.Media.ScaleTransform($scale, $scale))) }
  $enc = New-Object Windows.Media.Imaging.JpegBitmapEncoder
  $enc.QualityLevel = $Calidad
  $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($src))
  $path = Join-Path $out ($f.BaseName + '.jpg')
  $fs = [IO.File]::Create($path); $enc.Save($fs); $fs.Close()
  Write-Output ('{0}: {1}x{2}  {3:N0} KB (original {4:N0} KB)' -f $f.BaseName, $src.PixelWidth, $src.PixelHeight, ((Get-Item $path).Length / 1KB), ($f.Length / 1KB))
}
