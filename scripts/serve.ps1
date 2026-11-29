param(
  [int]$Port = 4173
)

$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()
Write-Host "SHRUTI running at http://localhost:$Port/ (Press Ctrl+C to stop)"

$Mime = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".webmanifest" = "application/manifest+json; charset=utf-8"
  ".svg"  = "image/svg+xml"
}

try {
  while ($Listener.IsListening) {
    $Ctx = $Listener.GetContext()
    $Rel = $Ctx.Request.Url.AbsolutePath.TrimStart("/")
    if ([string]::IsNullOrWhiteSpace($Rel)) { $Rel = "index.html" }
    $Target = Join-Path $Root ($Rel -replace "/", "\")

    if ((Test-Path $Target -PathType Leaf)) {
      $Ext = [System.IO.Path]::GetExtension($Target).ToLowerInvariant()
      $Ctx.Response.ContentType = if ($Mime.ContainsKey($Ext)) { $Mime[$Ext] } else { "application/octet-stream" }
      $Bytes = [System.IO.File]::ReadAllBytes($Target)
      $Ctx.Response.ContentLength64 = $Bytes.Length
      $Ctx.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    } else {
      $Ctx.Response.StatusCode = 404
    }
    $Ctx.Response.Close()
  }
} finally {
  $Listener.Stop()
}
