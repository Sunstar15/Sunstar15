Add-Type -AssemblyName System.Drawing

$source = [System.Drawing.Image]::FromFile((Resolve-Path "public\images\grace-breed-transparent.png"))
try {
    foreach ($item in @(
        @{ Path = "app\icon.png"; Size = 512; LogoWidth = 408 },
        @{ Path = "app\apple-icon.png"; Size = 180; LogoWidth = 144 }
    )) {
        $size = [int]$item.Size
        $canvas = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        try {
            $graphics = [System.Drawing.Graphics]::FromImage($canvas)
            try {
                $graphics.Clear([System.Drawing.Color]::FromArgb(16, 22, 40))
                $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
                $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

                $logoWidth = [int]$item.LogoWidth
                $logoHeight = [int][Math]::Round($logoWidth * $source.Height / $source.Width)
                $x = [int](($size - $logoWidth) / 2)
                $y = [int](($size - $logoHeight) / 2)
                $graphics.DrawImage($source, $x, $y, $logoWidth, $logoHeight)
            } finally { $graphics.Dispose() }
            $canvas.Save((Join-Path (Get-Location) $item.Path), [System.Drawing.Imaging.ImageFormat]::Png)
            "Wrote $($item.Path) ($size x $size)"
        } finally { $canvas.Dispose() }
    }
} finally { $source.Dispose() }
