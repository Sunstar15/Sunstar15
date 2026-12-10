Add-Type -AssemblyName System.Drawing

function Get-ImageStats {
    param([string]$Path)

    $img = [System.Drawing.Image]::FromFile($Path)
    try {
        $bmp = New-Object System.Drawing.Bitmap($img)
        try {
            $stepX = [Math]::Max(1, [int]($bmp.Width / 48))
            $stepY = [Math]::Max(1, [int]($bmp.Height / 48))
            $colors = New-Object 'System.Collections.Generic.HashSet[int]'
            $samples = 0
            $transparent = 0
            $nearWhite = 0
            $sum = 0.0
            $sumSq = 0.0
            $satSum = 0.0

            for ($y = 0; $y -lt $bmp.Height; $y += $stepY) {
                for ($x = 0; $x -lt $bmp.Width; $x += $stepX) {
                    $c = $bmp.GetPixel($x, $y)
                    $samples++
                    [void]$colors.Add($c.ToArgb())
                    if ($c.A -lt 16) { $transparent++ }
                    if ($c.R -gt 238 -and $c.G -gt 238 -and $c.B -gt 238) { $nearWhite++ }
                    $lum = 0.2126 * $c.R + 0.7152 * $c.G + 0.0722 * $c.B
                    $sum += $lum
                    $sumSq += $lum * $lum
                    $max = [Math]::Max($c.R, [Math]::Max($c.G, $c.B))
                    $min = [Math]::Min($c.R, [Math]::Min($c.G, $c.B))
                    if ($max -gt 0) { $satSum += ($max - $min) / $max }
                }
            }

            $mean = $sum / $samples
            $variance = [Math]::Max(0, ($sumSq / $samples) - ($mean * $mean))

            [pscustomobject]@{
                File = [System.IO.Path]::GetFileName($Path)
                Width = $bmp.Width
                Height = $bmp.Height
                Aspect = [Math]::Round($bmp.Width / $bmp.Height, 3)
                Colors = $colors.Count
                TransparentPct = [Math]::Round(100 * $transparent / $samples, 1)
                NearWhitePct = [Math]::Round(100 * $nearWhite / $samples, 1)
                MeanLum = [Math]::Round($mean, 1)
                LumStdDev = [Math]::Round([Math]::Sqrt($variance), 1)
                MeanSat = [Math]::Round($satSum / $samples, 3)
                FileKB = [Math]::Round((Get-Item $Path).Length / 1KB, 1)
            }
        } finally { $bmp.Dispose() }
    } finally { $img.Dispose() }
}

Get-ChildItem public\images | ForEach-Object { Get-ImageStats $_.FullName } | Format-Table -AutoSize
