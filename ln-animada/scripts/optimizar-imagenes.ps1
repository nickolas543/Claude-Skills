# Prepara las imágenes de la landing:
#  - Achica a 2000 px de ancho las escenas y a 1600 px la galería (g1..g6).
#  - Recortes con fondo de color plano (#00FF00, #0000FF o #FF00FF en las 4 esquinas): quita ese color
#    con bordes suaves y sin halo, y los guarda como PNG con transparencia.
#  - Avisa si un recorte (archivo que no es "-fondo" ni de galería) no tiene transparencia real,
#    o si una imagen quedó pesada.
#  - Las WebP que ya miden lo justo quedan tal cual (Windows lee WebP pero no lo puede guardar).
#  - Antes de tocar nada, copia los originales a <carpeta>\..\originales\ (una sola vez por archivo).
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File optimizar-imagenes.ps1 -Carpeta "<proyecto>\imagenes\landing" [-SoloRevisar]
# Si cambia la extensión de un archivo (por ejemplo .png -> .jpg), cambiala también en index.html y app.js.
param(
  [Parameter(Mandatory = $true)][string]$Carpeta,
  [int]$AnchoEscena = 2000,
  [int]$AnchoGaleria = 1600,
  [int]$Calidad = 84,
  [switch]$SoloRevisar
)
Add-Type -AssemblyName PresentationCore, WindowsBase
if (-not ('LandingPx' -as [type])) {
  Add-Type -TypeDefinition @'
using System;
public static class LandingPx {
  // Hay transparencia real (algún píxel con alfa < 250)
  public static bool HasAlpha(byte[] p) {
    for (int i = 3; i < p.Length; i += 4) if (p[i] < 250) return true;
    return false;
  }
  // Promedio de color de un cuadrado de 8x8 en (x, y): devuelve r, g, b, y la dispersión máxima
  public static int[] Patch(byte[] p, int w, int h, int x0, int y0) {
    long r = 0, g = 0, b = 0; int n = 0; int mnR = 255, mxR = 0, mnG = 255, mxG = 0, mnB = 255, mxB = 0;
    for (int y = y0; y < Math.Min(h, y0 + 8); y++) for (int x = x0; x < Math.Min(w, x0 + 8); x++) {
      int i = (y * w + x) * 4; int B = p[i], G = p[i + 1], R = p[i + 2];
      r += R; g += G; b += B; n++;
      mnR = Math.Min(mnR, R); mxR = Math.Max(mxR, R); mnG = Math.Min(mnG, G); mxG = Math.Max(mxG, G); mnB = Math.Min(mnB, B); mxB = Math.Max(mxB, B);
    }
    int spread = Math.Max(mxR - mnR, Math.Max(mxG - mnG, mxB - mnB));
    return new int[] { (int)(r / n), (int)(g / n), (int)(b / n), spread };
  }
  // Quita el color de fondo K: transparente si está cerca, borde suave en la transición,
  // y "desmezcla" el color de los bordes para que no quede halo verde/azul/magenta.
  public static int Key(byte[] p, int kr, int kg, int kb, double hard, double soft) {
    int cleared = 0;
    for (int i = 0; i < p.Length; i += 4) {
      double B = p[i], G = p[i + 1], R = p[i + 2];
      double d = Math.Sqrt((R - kr) * (R - kr) + (G - kg) * (G - kg) + (B - kb) * (B - kb));
      if (d <= hard) { p[i] = 0; p[i + 1] = 0; p[i + 2] = 0; p[i + 3] = 0; cleared++; continue; }
      if (d >= hard + soft) continue;
      double a = (d - hard) / soft;
      double nr = (R - (1 - a) * kr) / a, ng = (G - (1 - a) * kg) / a, nb = (B - (1 - a) * kb) / a;
      p[i + 2] = (byte)Math.Max(0, Math.Min(255, nr));
      p[i + 1] = (byte)Math.Max(0, Math.Min(255, ng));
      p[i] = (byte)Math.Max(0, Math.Min(255, nb));
      p[i + 3] = (byte)Math.Round(a * p[i + 3]);
    }
    return cleared;
  }
}
'@
}

$Carpeta = (Resolve-Path -LiteralPath $Carpeta).Path
$orig = Join-Path (Split-Path $Carpeta -Parent) 'originales'
$keys = @{ 'verde' = @(0, 255, 0); 'azul' = @(0, 0, 255); 'magenta' = @(255, 0, 255) }

function Get-Pixels($bmp) {
  $c = New-Object Windows.Media.Imaging.FormatConvertedBitmap($bmp, [Windows.Media.PixelFormats]::Bgra32, $null, 0)
  $stride = $c.PixelWidth * 4
  $buf = New-Object byte[] ($stride * $c.PixelHeight)
  $c.CopyPixels($buf, $stride, 0)
  return , $buf
}
function Save-Image($pixels, $w, $h, $path, $alpha) {
  $bs = [Windows.Media.Imaging.BitmapSource]::Create($w, $h, 96, 96, [Windows.Media.PixelFormats]::Bgra32, $null, $pixels, $w * 4)
  if ($alpha) { $enc = New-Object Windows.Media.Imaging.PngBitmapEncoder }
  else { $enc = New-Object Windows.Media.Imaging.JpegBitmapEncoder; $enc.QualityLevel = $Calidad }
  $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($bs))
  $fs = [IO.File]::Create($path); $enc.Save($fs); $fs.Close()
}

$files = Get-ChildItem -LiteralPath $Carpeta -File | Where-Object { $_.Extension -match '^\.(webp|png|jpe?g)$' } | Sort-Object Name
foreach ($f in $files) {
  $esGaleria = $f.BaseName -match '^g\d+$'
  $esFondo = $f.BaseName -match '-fondo$'
  $esRecorte = -not $esGaleria -and -not $esFondo
  $frame = [Windows.Media.Imaging.BitmapDecoder]::Create((New-Object Uri $f.FullName), 'None', 'OnLoad').Frames[0]
  $w0 = $frame.PixelWidth; $h0 = $frame.PixelHeight
  $max = $(if ($esGaleria) { $AnchoGaleria } else { $AnchoEscena })
  $scale = [Math]::Min(1.0, $max / $w0)
  $bmp = $frame
  if ($scale -lt 1) { $bmp = New-Object Windows.Media.Imaging.TransformedBitmap($frame, (New-Object Windows.Media.ScaleTransform($scale, $scale))) }
  $w = $bmp.PixelWidth; $h = $bmp.PixelHeight
  $px = Get-Pixels $bmp
  $alpha = [LandingPx]::HasAlpha($px)
  $notas = @()

  # ¿Fondo de color plano para quitar?
  $keyName = $null; $fondoRGB = $null
  if ($esRecorte -and -not $alpha) {
    # Muestras a lo largo de todo el borde (los recortes suelen tapar una o dos esquinas)
    $corners = @()
    foreach ($t in 0..7) {
      $x = [int](($w - 8) * $t / 7); $y = [int](($h - 8) * $t / 7)
      $corners += , ([LandingPx]::Patch($px, $w, $h, $x, 0))
      $corners += , ([LandingPx]::Patch($px, $w, $h, $x, $h - 8))
      $corners += , ([LandingPx]::Patch($px, $w, $h, 0, $y))
      $corners += , ([LandingPx]::Patch($px, $w, $h, $w - 8, $y))
    }
    $minimo = [Math]::Ceiling($corners.Count * 0.3)
    foreach ($name in $keys.Keys) {
      $ref = $keys[$name]
      $near = @($corners | Where-Object { [Math]::Sqrt([Math]::Pow($_[0] - $ref[0], 2) + [Math]::Pow($_[1] - $ref[1], 2) + [Math]::Pow($_[2] - $ref[2], 2)) -lt 110 })
      if ($near.Count -ge $minimo) {
        $keyName = $name
        $fondoRGB = @([int](($near | ForEach-Object { $_[0] } | Measure-Object -Average).Average),
               [int](($near | ForEach-Object { $_[1] } | Measure-Object -Average).Average),
               [int](($near | ForEach-Object { $_[2] } | Measure-Object -Average).Average))
      }
    }
    if (-not $keyName) {
      $grises = @($corners | Where-Object { [Math]::Abs($_[0] - $_[1]) -lt 12 -and [Math]::Abs($_[1] - $_[2]) -lt 12 -and $_[0] -gt 150 -and $_[3] -gt 25 })
      if ($grises.Count -ge $minimo) { $notas += 'parece un cuadriculado DIBUJADO (no es transparencia): regenerarla con fondo de color plano' }
      else { $notas += 'SIN transparencia: hay que regenerarla con fondo transparente o de color plano' }
    }
  }

  $cambia = ($scale -lt 1) -or $keyName
  $destino = $f.FullName
  $salida = 'igual'
  if ($cambia -and -not $SoloRevisar) {
    if (-not (Test-Path -LiteralPath $orig)) { New-Item -ItemType Directory -Force $orig | Out-Null }
    $copia = Join-Path $orig $f.Name
    if (-not (Test-Path -LiteralPath $copia)) { Copy-Item -LiteralPath $f.FullName $copia }
    if ($keyName) {
      $n = [LandingPx]::Key($px, $fondoRGB[0], $fondoRGB[1], $fondoRGB[2], 70, 70)
      $alpha = $true
      $notas += ('fondo {0} quitado ({1:N0} % del cuadro)' -f $keyName, (100 * $n / ($w * $h)))
    }
    $ext = $(if ($alpha) { '.png' } else { '.jpg' })
    $destino = Join-Path $Carpeta ($f.BaseName + $ext)
    Save-Image $px $w $h $destino $alpha
    if ($destino -ne $f.FullName) { Remove-Item -LiteralPath $f.FullName -Force -Confirm:$false; $notas += "AHORA ES $($f.BaseName)$ext (actualizar index.html)" }
    $salida = '{0}x{1}' -f $w, $h
  } elseif ($cambia) { $salida = "se achicaría a ${w}x${h}" + $(if ($keyName) { ", se quitaría fondo $keyName" } else { '' }) }

  $kb = (Get-Item -LiteralPath $destino).Length / 1KB
  $limite = $(if ($esGaleria) { 500 } elseif ($alpha) { 900 } else { 600 })
  if ($kb -gt $limite) { $notas += ('pesada ({0:N0} KB): si se puede, exportarla en WebP' -f $kb) }
  $tipo = $(if ($esGaleria) { 'galeria' } elseif ($esFondo) { 'fondo' } else { 'recorte' })
  Write-Output ('{0,-22} {1,-8} {2,5}x{3,-5} alfa:{4,-3} {5,7:N0} KB  {6}  {7}' -f $f.Name, $tipo, $w0, $h0, $(if ($alpha) { 'si' } else { 'no' }), $kb, $salida, ($notas -join ' | '))
}
