# Run on Windows with PowerShell. Tests only a new temporary directory, never production.
$ErrorActionPreference='Stop'
$root=Join-Path ([IO.Path]::GetTempPath()) ('horeca-lock-test-'+[Guid]::NewGuid().ToString('N'))
[IO.Directory]::CreateDirectory($root)|Out-Null
$path=Join-Path $root 'automatic-backup.lock'
$first=$null
$second=$null
try {
    [IO.File]::WriteAllText($path,'stale sentinel')
    $first=[IO.File]::Open($path,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::Write,[IO.FileShare]::None)
    $blocked=$false
    try { $second=[IO.File]::Open($path,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::Write,[IO.FileShare]::None) }
    catch [IO.IOException] { $blocked=$true }
    if(-not $blocked){throw 'Exclusive lock test failed'}
    $first.Dispose();$first=$null
    $second=[IO.File]::Open($path,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::Write,[IO.FileShare]::None)
    $second.Dispose();$second=$null
    if(-not(Test-Path -LiteralPath $path -PathType Leaf)){throw 'Persistent lock missing'}
    Write-Output 'PASS: stale lock reused; concurrent lock rejected; release permits new lock.'
} finally {
    if($null -ne $first){$first.Dispose()}
    if($null -ne $second){$second.Dispose()}
    Remove-Item -LiteralPath $root -Recurse -Force
}
