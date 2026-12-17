# Arma el zip para publicar (Cloudflare Pages o Netlify; se arrastra en su página).
# Usa la API ZipFile de .NET con rutas "/": el Compress-Archive de PowerShell 5.1 guarda "\" y el hosting no encuentra las imágenes.
# Solo entra lo que la página necesita: html, css, js, _headers e imagenes/ (sin imagenes/originales).
# Nunca entran scripts, documentos .md, archivos .config (claves) ni otros zips.
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File armar-zip.ps1 -Proyecto "<carpeta>" -Nombre "estudio-norte"
param(
  [Parameter(Mandatory = $true)][string]$Proyecto,
  [Parameter(Mandatory = $true)][string]$Nombre
)
$Proyecto = (Resolve-Path -LiteralPath $Proyecto).Path.TrimEnd('\')
$zip = Join-Path $Proyecto ($Nombre + '-sitio.zip')

$permitidas = '^\.(html|css|js|webp|png|jpe?g|svg|gif|ico|avif|woff2?|txt|xml|webmanifest)$'
$files = @()
foreach ($f in Get-ChildItem -LiteralPath $Proyecto -File) {
  if ($f.Name -eq '_headers' -or $f.Name -eq '_redirects' -or ($f.Extension -match '^\.(html|css|js|ico|txt|xml|webmanifest)$')) { $files += $f }
}
$img = Join-Path $Proyecto 'imagenes'
if (Test-Path -LiteralPath $img) {
  $files += Get-ChildItem -LiteralPath $img -Recurse -File | Where-Object {
    $_.Extension -match $permitidas -and $_.FullName -notmatch '\\imagenes\\originales\\'
  }
}
$files = $files | Where-Object { $_.Extension -notmatch '^\.(ps1|md|config|zip|env)$' }

if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force -Confirm:$false }
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$z = [IO.Compression.ZipFile]::Open($zip, 'Create')
foreach ($f in $files) {
  $name = $f.FullName.Substring($Proyecto.Length + 1) -replace '\\', '/'
  [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $f.FullName, $name, 'Optimal')
}
$z.Dispose()

$z = [IO.Compression.ZipFile]::OpenRead($zip)
$names = $z.Entries | ForEach-Object { $_.FullName }
$z.Dispose()
if (-not ($names -contains 'index.html')) { Write-Output 'ATENCIÓN: el zip no tiene index.html en la raíz' }
Write-Output ('{0}  ->  {1} archivos, {2:N1} MB' -f $zip, $names.Count, ((Get-Item $zip).Length / 1MB))
Write-Output ($names -join ', ')
