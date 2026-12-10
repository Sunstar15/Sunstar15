Add-Type -AssemblyName System.Drawing

$path = "public\images\grace-breed-transparent.png"
$img = [System.Drawing.Image]::FromFile((Resolve-Path $path))
try {
    $bmp = New-Object System.Drawing.Bitmap($img)
    try {
        $minX = $bmp.Width; $minY = $bmp.Height; $maxX = -1; $maxY = -1
        $sumR = 0.0; $sumG = 0.0; $sumB = 0.0; $count = 0
        for ($y = 0; $y -lt $bmp.Height; $y++) {
            for ($x = 0; $x -lt $bmp.Width; $x++) {
                $c = $bmp.GetPixel($x, $y)
                if ($c.A -gt 24) {
                    if ($x -lt $minX) { $minX = $x }
                    if ($x -gt $maxX) { $maxX = $x }
                    if ($y -lt $minY) { $minY = $y }
                    if ($y -gt $maxY) { $maxY = $y }
                    if ($c.A -gt 200) {
                        $sumR += $c.R; $sumG += $c.G; $sumB += $c.B; $count++
                    }
                }
            }
        }
        [pscustomobject]@{
            Width = $bmp.Width
            Height = $bmp.Height
            ContentX = $minX
            ContentY = $minY
            ContentWidth = ($maxX - $minX + 1)
            ContentHeight = ($maxY - $minY + 1)
            AvgR = [Math]::Round($sumR / $count, 0)
            AvgG = [Math]::Round($sumG / $count, 0)
            AvgB = [Math]::Round($sumB / $count, 0)
        } | Format-List
    } finally { $bmp.Dispose() }
} finally { $img.Dispose() }
