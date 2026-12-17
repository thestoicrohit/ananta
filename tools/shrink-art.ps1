param([string]$Dir, [int]$Max = 1000, [int]$MinKB = 300)
Add-Type -AssemblyName System.Drawing
$jpg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]84)
$before = 0; $after = 0; $n = 0
Get-ChildItem $Dir -File | Where-Object { $_.Length -gt $MinKB * 1KB } | ForEach-Object {
  $f = $_.FullName; $ext = $_.Extension.ToLower()
  $img = [System.Drawing.Image]::FromFile($f)
  try {
    # honour EXIF orientation so nothing comes out sideways
    if ($img.PropertyIdList -contains 0x0112) {
      $o = $img.GetPropertyItem(0x0112).Value[0]
      switch ($o) { 3 { $img.RotateFlip('Rotate180FlipNone') } 6 { $img.RotateFlip('Rotate90FlipNone') } 8 { $img.RotateFlip('Rotate270FlipNone') } }
    }
    $w = $img.Width; $h = $img.Height
    $s = [Math]::Min(1.0, $Max / [Math]::Max($w, $h))
    $nw = [int]([Math]::Round($w * $s)); $nh = [int]([Math]::Round($h * $s))
    $bmp = New-Object System.Drawing.Bitmap($nw, $nh)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'
    $g.DrawImage($img, 0, 0, $nw, $nh)
    $g.Dispose()
  } finally { $img.Dispose() }
  $tmp = "$f.tmp"
  if ($ext -eq '.png') { $bmp.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png) } else { $bmp.Save($tmp, $jpg, $ep) }
  $bmp.Dispose()
  $old = (Get-Item $f).Length; $new = (Get-Item $tmp).Length
  if ($new -lt $old) { Move-Item $tmp $f -Force; $before += $old; $after += $new; $n++ } else { Remove-Item $tmp }
}
"{0} files shrunk: {1:N1} MB -> {2:N1} MB" -f $n, ($before / 1MB), ($after / 1MB)
