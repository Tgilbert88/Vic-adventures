# Downloads CFA's Total Fire Ban and Fire Danger Rating forecast (RSS) and saves it as fire.json for the apps.
# Browsers can't read CFA's feed directly (it doesn't allow cross-site requests), so this copy is served
# from the same site. A GitHub Action runs it every 30 minutes; run it by hand for local previews:
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\update-fire.ps1
$ErrorActionPreference = 'Stop'
$url = 'https://www.cfa.vic.gov.au/cfa/rssfeed/tfbfdrforecast_rss.xml'
$out = Join-Path (Split-Path $PSScriptRoot -Parent) 'fire.json'

$res = Invoke-WebRequest -Uri $url -UseBasicParsing -UserAgent 'Mozilla/5.0 (Vic Outdoors fire danger copy)' -TimeoutSec 60
# Decode the raw bytes as UTF-8 ourselves, so the byte-order mark is handled the same in every PowerShell version.
$text = [Text.Encoding]::UTF8.GetString($res.RawContentStream.ToArray()).TrimStart([char]0xFEFF)
[xml]$rss = $text

$days = @()
foreach ($item in $rss.rss.channel.item) {
  $date = [datetime]::ParseExact(($item.title -replace '^\w+,\s*', ''), 'd MMMM yyyy', [Globalization.CultureInfo]::InvariantCulture)
  $html = [Net.WebUtility]::HtmlDecode($item.description)
  $parts = $html -split 'Fire Danger Ratings', 2
  $tfb = [ordered]@{}; $ratings = [ordered]@{}
  foreach ($m in [regex]::Matches($parts[0], '([A-Z][A-Za-z ]+?):\s*([A-Z][A-Z \-]*?)\s*<br')) {
    $tfb[$m.Groups[1].Value.Trim()] = $m.Groups[2].Value.Trim().StartsWith('YES')
  }
  $issued = ''
  if ($parts.Count -gt 1) {
    $im = [regex]::Match($parts[1], 'issued at:\s*([^<]+)')
    if ($im.Success) { $issued = $im.Groups[1].Value.Trim() }
    foreach ($m in [regex]::Matches($parts[1], '([A-Z][A-Za-z ]+?):\s*([A-Z][A-Z \-]*?)\s*<br')) {
      $ratings[$m.Groups[1].Value.Trim()] = $m.Groups[2].Value.Trim()
    }
  }
  $days += [ordered]@{ date = $date.ToString('yyyy-MM-dd'); issued = $issued; totalFireBan = $tfb; ratings = $ratings }
}
if ($days.Count -eq 0) { throw 'No forecast days found in the CFA feed.' }

$json = [ordered]@{
  source = 'CFA Total Fire Ban & Fire Danger Ratings forecast (Bureau of Meteorology)'
  sourceUrl = 'https://www.cfa.vic.gov.au/warnings-restrictions/total-fire-bans-and-ratings'
  feedDate = [string]$rss.rss.channel.pubDate
  days = $days
} | ConvertTo-Json -Depth 6
[IO.File]::WriteAllText($out, $json + "`n", (New-Object Text.UTF8Encoding $false))
Write-Host "Saved $($days.Count) days to $out"
