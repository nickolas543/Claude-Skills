# Revisa un proyecto antes de subirlo a GitHub. Solo lee: no cambia nada ni muestra el valor de ninguna clave.
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File revisar.ps1 -Ruta "C:\mi\proyecto"
# (Sin acentos a proposito: Windows PowerShell 5.1 los rompe si el archivo no lleva BOM.)
param([Parameter(Mandatory = $true)][string]$Ruta)

$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
if (-not (Test-Path -LiteralPath $Ruta -PathType Container)) { Write-Output "No existe la carpeta: $Ruta"; exit 1 }
$raiz = (Resolve-Path -LiteralPath $Ruta).ProviderPath.TrimEnd('\')
$git = [bool](Get-Command git -ErrorAction SilentlyContinue)
$gh = [bool](Get-Command gh -ErrorAction SilentlyContinue)

Write-Output '== Programas'
Write-Output "Git: $git"
Write-Output "GitHub CLI: $gh"
if ($gh) {
  $login = gh api user --jq .login 2>$null
  if ($LASTEXITCODE -eq 0 -and $login) { Write-Output "Cuenta: $login" } else { Write-Output 'Cuenta: sin sesion iniciada' }
}

Write-Output '== Repositorio'
$esRepo = $false
if ($git) {
  $tope = git -C $raiz rev-parse --show-toplevel 2>$null
  if ($LASTEXITCODE -eq 0 -and $tope) {
    $esRepo = $true
    Write-Output "Raiz de Git: $tope"
    $remoto = git -C $raiz remote get-url origin 2>$null
    if ($remoto) { Write-Output ('Remoto: ' + ($remoto -replace '//[^/@]+@', '//')) } else { Write-Output 'Remoto: ninguno' }
    Write-Output ('Cambios sin guardar: ' + @(git -C $raiz status --porcelain).Count)
  } else { Write-Output 'Todavia no es un repositorio' }
}
foreach ($f in '.gitignore', 'README.md') { Write-Output ("${f}: " + (Test-Path -LiteralPath (Join-Path $raiz $f))) }

# Si ya es repositorio se revisa justo lo que Git subiria; si no, todo menos lo que nunca va
if ($esRepo) {
  $rutas = git -C $raiz -c core.quotepath=off ls-files --cached --others --exclude-standard
  $archivos = @($rutas | ForEach-Object { Get-Item -LiteralPath (Join-Path $raiz $_) -Force -ErrorAction SilentlyContinue })
  Write-Output '== Se revisa lo que Git subiria'
} else {
  $fuera = '^(.*\\)?(node_modules|\.git|dist|dist-ssr|build|\.next|\.venv|venv|vendor|__pycache__|\.claude)\\'
  $archivos = @(Get-ChildItem -LiteralPath $raiz -Recurse -File -Force -ErrorAction SilentlyContinue | Where-Object { $_.FullName.Substring($raiz.Length + 1) -notmatch $fuera })
  Write-Output '== Se revisa toda la carpeta (menos dependencias y compilados)'
}
$rel = { param($p) $p.Substring($raiz.Length + 1) }
Write-Output ('Archivos: {0}   Peso: {1:N1} MB' -f $archivos.Count, (($archivos | Measure-Object Length -Sum).Sum / 1MB))

Write-Output '== Archivos que suelen tener claves (no abrirlos)'
$nombre = '^(\.env(\..+)?|.*\.(key|pem|pfx|p12|jks|keystore|kdbx)|id_(rsa|ed25519|ecdsa)|credentials.*|.*secret.*\.(json|txt|ya?ml|config)|service-?account.*\.json|gemini\.config|\.npmrc|\.netrc)$'
$n = 0
foreach ($a in $archivos) { if ($a.Name -match $nombre -and $a.Name -notmatch '\.(example|sample)$') { Write-Output ('  ' + (& $rel $a.FullName)); $n++ } }
if (-not $n) { Write-Output '  ninguno' }

$patrones = [ordered]@{
  'CLAVE Google'          = 'AIza[0-9A-Za-z_-]{30,}'
  'CLAVE AWS'             = '\b(AKIA|ASIA)[0-9A-Z]{16}\b'
  'CLAVE GitHub'          = '\b(gh[pousr]_[0-9A-Za-z]{30,}|github_pat_[0-9A-Za-z_]{30,})'
  'CLAVE OpenAI/Anthropic' = '\bsk-[0-9A-Za-z_-]{20,}'
  'CLAVE Stripe'          = '\b[sr]k_live_[0-9A-Za-z]{16,}'
  'CLAVE Slack'           = '\bxox[abprs]-[0-9A-Za-z-]{10,}'
  'CLAVE privada'         = '-----BEGIN [A-Z ]*PRIVATE KEY-----'
  'CLAVE en direccion'    = '[a-z][a-z0-9+]*://[^/\s:@''"$<{]+:[^/\s:@''"$<{]+@'
  'POSIBLE clave'         = '(?i)(password|passwd|contrasena|secret|api_?key|access_?token|auth_?token)["'']?\s*[:=]\s*["''][^"''\s$<{]{8,}["'']'
  'CORREO'                = '[A-Za-z0-9._%+-]+@(gmail|hotmail|outlook|yahoo|icloud)\.[a-z.]+'
  'RUTA de la compu'      = '(?i)[A-Z]:\\+Users\\+[^\\\s"''<>%$]+'
}
$binario = '^\.(png|jpe?g|webp|gif|ico|avif|bmp|mp4|webm|mov|mp3|wav|ogg|woff2?|ttf|otf|eot|pdf|zip|rar|7z|gz|exe|dll|db|sqlite3?|skill|docx|xlsx|pptx)$'
Write-Output '== Claves y datos personales escritos en los archivos (archivo:linea)'
$n = 0
foreach ($a in $archivos) {
  if ($a.Extension -match $binario -or $a.Length -gt 5MB -or $a.Name -match '^(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$') { continue }
  foreach ($k in $patrones.Keys) {
    foreach ($m in @(Select-String -LiteralPath $a.FullName -Pattern $patrones[$k] -CaseSensitive -ErrorAction SilentlyContinue)) {
      Write-Output ('  {0}  {1}:{2}' -f $k, (& $rel $a.FullName), $m.LineNumber); $n++
    }
  }
}
if (-not $n) { Write-Output '  nada encontrado (igual revisar la lista de archivos a ojo)' }

Write-Output '== Archivos grandes (GitHub avisa desde 50 MB y rechaza desde 100 MB)'
$g = @($archivos | Where-Object { $_.Length -gt 20MB })
if ($g.Count) { foreach ($a in $g) { Write-Output ('  {0}  {1:N0} MB' -f (& $rel $a.FullName), ($a.Length / 1MB)) } } else { Write-Output '  ninguno' }
exit 0
