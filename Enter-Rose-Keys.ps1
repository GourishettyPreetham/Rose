param([switch]$GeminiOnly)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$stateDir = Join-Path $PSScriptRoot 'Rose\state'
[System.IO.Directory]::CreateDirectory($stateDir) | Out-Null
$form = New-Object System.Windows.Forms.Form
$form.Text = 'Rose - API keys'
$form.Size = New-Object System.Drawing.Size(550,330)
$form.StartPosition = 'CenterScreen'
$form.TopMost = $true
$intro = New-Object System.Windows.Forms.Label
$intro.Text = 'Enter your Gemini and ElevenLabs API keys. Keys are saved locally for Rose and are never printed in chat.'
$intro.Location = New-Object System.Drawing.Point(20,15)
$intro.Size = New-Object System.Drawing.Size(495,45)
$form.Controls.Add($intro)
$inputs = @{}
$keyNames = if ($GeminiOnly) { @('GEMINI_API_KEY') } else { @('GEMINI_API_KEY','ELEVENLABS_API_KEY') }
if ($GeminiOnly) { $form.Text = 'Rose - Replace Gemini API key'; $intro.Text = 'Enter your new Gemini API key. Your ElevenLabs key will stay unchanged.' }
$row = 0
foreach ($name in $keyNames) {
  $label = New-Object System.Windows.Forms.Label
  $label.Text = $name
  $label.Location = New-Object System.Drawing.Point(20,(70 + $row * 65))
  $label.Size = New-Object System.Drawing.Size(490,20)
  $form.Controls.Add($label)
  $inputBox = New-Object System.Windows.Forms.TextBox
  $inputBox.Location = New-Object System.Drawing.Point(20,(92 + $row * 65))
  $inputBox.Size = New-Object System.Drawing.Size(490,25)
  $inputBox.UseSystemPasswordChar = $true
  $form.Controls.Add($inputBox)
  $inputs[$name] = $inputBox
  $row++
}
$save = New-Object System.Windows.Forms.Button
$save.Text = 'Save keys'
$save.Location = New-Object System.Drawing.Point(395,225)
$save.Size = New-Object System.Drawing.Size(115,32)
$save.Add_Click({
  $savedKeys = @{}
  $envPath = Join-Path $stateDir '.env'
  if (Test-Path $envPath) {
    foreach ($line in [IO.File]::ReadAllLines($envPath)) {
      $pair = $line.Split('=',2)
      if ($pair.Count -eq 2) { $savedKeys[$pair[0]] = $pair[1] }
    }
  }
  foreach ($name in $keyNames) {
    $value = $inputs[$name].Text.Trim()
    if ([string]::IsNullOrWhiteSpace($value) -or $value -match '[\r\n]') {
      [System.Windows.Forms.MessageBox]::Show('Please fill in the API key fields.','Rose') | Out-Null
      return
    }
    $savedKeys[$name] = $value
  }
  $lines = @($savedKeys.Keys | Sort-Object | ForEach-Object { "$_=$($savedKeys[$_])" })
  [System.IO.File]::WriteAllLines($envPath,$lines,(New-Object System.Text.UTF8Encoding($false)))
  $sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
  & icacls.exe $envPath '/inheritance:r' '/grant:r' "*${sid}:(F)" '*S-1-5-18:(F)' | Out-Null
  if ($LASTEXITCODE -ne 0) {
    [System.Windows.Forms.MessageBox]::Show('The keys were saved, but file permissions could not be updated. Return to Codex for help.','Rose') | Out-Null
  }
  $form.Close()
})
$form.Controls.Add($save)
$form.AcceptButton = $save
[void]$form.ShowDialog()
