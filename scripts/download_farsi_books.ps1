$ErrorActionPreference = "Stop"

$BaseUrl = "https://risaleglobal.com"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$OutRoot = Join-Path $Root "assets\books\farsi"
$PhotoRoot = Join-Path $OutRoot "bookPhotos"
$BooksRoot = Join-Path $OutRoot "books"
$ManifestPath = Join-Path $OutRoot "books.json"

New-Item -ItemType Directory -Force -Path $PhotoRoot | Out-Null
New-Item -ItemType Directory -Force -Path $BooksRoot | Out-Null

function Save-Url {
  param(
    [Parameter(Mandatory = $true)][string]$Url,
    [Parameter(Mandatory = $true)][string]$OutFile
  )

  $Dir = Split-Path -Parent $OutFile
  New-Item -ItemType Directory -Force -Path $Dir | Out-Null
  if (Test-Path -LiteralPath $OutFile) {
    return
  }
  Invoke-WebRequest -UseBasicParsing -Uri $Url -OutFile $OutFile
}

$BooksUrl = "$BaseUrl/res/farsi/books.json"
Save-Url -Url $BooksUrl -OutFile $ManifestPath
$Books = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json

foreach ($Book in $Books) {
  $BookId = $Book.bookId
  $PhotoId = $Book.photoId
  $BookDir = Join-Path $BooksRoot $BookId

  Write-Host "Downloading $BookId..."

  Save-Url `
    -Url "$BaseUrl/res/farsi/bookPhotos/$PhotoId.png" `
    -OutFile (Join-Path $PhotoRoot "$PhotoId.png")

  Save-Url `
    -Url "$BaseUrl/res/farsi/books/$BookId/fihrist.txt" `
    -OutFile (Join-Path $BookDir "fihrist.txt")

  for ($Index = 0; $Index -lt [int]$Book.totalSections; $Index++) {
    Save-Url `
      -Url "$BaseUrl/res/farsi/books/$BookId/$BookId-section-$Index.html" `
      -OutFile (Join-Path $BookDir "$BookId-section-$Index.html")
  }
}

Write-Host "Done. Downloaded $($Books.Count) Farsi books into $OutRoot"
