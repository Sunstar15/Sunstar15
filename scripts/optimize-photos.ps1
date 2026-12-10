Add-Type -AssemblyName System.Drawing

$quality = 85L
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$parameters = New-Object System.Drawing.Imaging.EncoderParameters(1)
$parameters.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $quality)

foreach ($name in @('choir-1', 'choir-2', 'members', 'pastor-1')) {
    $sourcePath = "public\images\$name.png"
    $targetPath = "public\images\$name.jpg"
    $source = [System.Drawing.Image]::FromFile((Resolve-Path $sourcePath))
    try {
        $bitmap = New-Object System.Drawing.Bitmap($source.Width, $source.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
        try {
            $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
            try {
                $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
                $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
                $graphics.Clear([System.Drawing.Color]::White)
                $graphics.DrawImage($source, 0, 0, $source.Width, $source.Height)
            } finally { $graphics.Dispose() }
            $bitmap.Save((Join-Path (Get-Location) $targetPath), $encoder, $parameters)
        } finally { $bitmap.Dispose() }
    } finally { $source.Dispose() }

    $before = (Get-Item $sourcePath).Length
    $after = (Get-Item $targetPath).Length
    "{0}: {1:N0} KB -> {2:N0} KB ({3:P0} of original)" -f $name, ($before / 1KB), ($after / 1KB), ($after / $before)
}
