# Installs only the known lock fix in the existing local runner.
# No credentials are read or changed. Does not delete the lock file.
# Run under the same Windows account as the scheduled backup.
[CmdletBinding()]
param(
    [string]$RunnerPath,
    [switch]$Apply,
    [switch]$RunBackup
)
$ErrorActionPreference='Stop'
Set-StrictMode -Version Latest
if($RunBackup -and -not $Apply){throw 'Gebruik -Apply -RunBackup samen.'}

# Discover the exact scheduled runner if no explicit path is supplied.
if(-not $RunnerPath){
    $matchesFound=@()
    foreach($task in @(Get-ScheduledTask)){
        foreach($action in @($task.Actions)){
            $prop=$action.PSObject.Properties['Arguments']
            if($null -eq $prop){continue}
            $argsText=[string]$prop.Value
            $m=[regex]::Match($argsText,'(?i)(?:"(?<p>[^"]*Run-HorecaBackup\.ps1)"|(?<p>[^\s"]*Run-HorecaBackup\.ps1))')
            if($m.Success){
                $candidate=[Environment]::ExpandEnvironmentVariables($m.Groups['p'].Value)
                if([IO.Path]::IsPathRooted($candidate)){$matchesFound+=$candidate}
            }
        }
    }
    $unique=@($matchesFound | Sort-Object -Unique)
    if($unique.Count -ne 1){throw 'Geen unieke geplande runner gevonden. Controleer Taakplanner en geef -RunnerPath op. Er is niets gewijzigd.'}
    $RunnerPath=$unique[0]
}
$runner=(Resolve-Path -LiteralPath $RunnerPath).ProviderPath
if([IO.Path]::GetFileName($runner) -ne 'Run-HorecaBackup.ps1'){throw 'Onverwachte bestandsnaam.'}
$source=[IO.File]::ReadAllText($runner)
$source=$source.Replace("`r`n","`n")
$m=[regex]::Match($source,'(?m)^\$privateDir=''([^''\r\n]+)''\s*$')
if(-not $m.Success){throw 'Onbekende privateDir-configuratie; geen wijziging.'}
$privateDir=[IO.Path]::GetFullPath($m.Groups[1].Value)
$expectedDir=[IO.Path]::GetFullPath((Join-Path $env:LOCALAPPDATA 'HorecaOS-PrivateBackup'))
if(-not [string]::Equals($privateDir,$expectedDir,[StringComparison]::OrdinalIgnoreCase)){throw 'Voer uit onder het oorspronkelijke Windows-account. Er is niets gewijzigd.'}
if(-not(Test-Path -LiteralPath $privateDir -PathType Container)){throw 'Back-upmap ontbreekt.'}
$lockPath=Join-Path $privateDir 'automatic-backup.lock'
if(-not $source.Contains('$lockPath=Join-Path $privateDir ''automatic-backup.lock''')){throw 'Onbekende lockconfiguratie.'}

$oldLock='    $lock=[IO.File]::Open($lockPath,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)'
$newLock=@'
    # The file is a permanent lock carrier, not proof of an active run.
    # Windows releases the exclusive handle when a process exits, even after a crash.
    # Do not delete the file: another process may have acquired its handle.
    try {
        $lock=[IO.File]::Open($lockPath,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::Write,[IO.FileShare]::None)
    } catch {
        $cause=$_.Exception
        while($null -ne $cause.InnerException){$cause=$cause.InnerException}
        if($cause -is [IO.IOException] -and (($cause.HResult -band 65535) -in @(32,33))){throw 'BACKUP_ALREADY_RUNNING'}
        throw
    }
'@
$oldError=@'
    $result.error=if($_.Exception.Message -match 'expired'){ 'READ_CREDENTIAL_EXPIRED' } else { 'AUTOMATIC_BACKUP_FAILED' }
'@
$newError=@'
    $result.error=if($_.Exception.Message -eq 'BACKUP_ALREADY_RUNNING'){ 'BACKUP_ALREADY_RUNNING' } elseif($_.Exception.Message -match 'expired'){ 'READ_CREDENTIAL_EXPIRED' } else { 'AUTOMATIC_BACKUP_FAILED' }
'@
$oldCleanup=@'
    if($lock){
        $lock.Dispose()
        if(Test-Path -LiteralPath $lockPath){Remove-Item -LiteralPath $lockPath -Force}
    }
'@
$finallyAnchor='} finally {'+"`n"+'    $result.completedAt='
function Replace-ExactlyOnce([string]$Value,[string]$Old,[string]$New){
    $i=$Value.IndexOf($Old,[StringComparison]::Ordinal)
    if($i -lt 0 -or $Value.IndexOf($Old,$i+$Old.Length,[StringComparison]::Ordinal) -ge 0){throw 'Onverwachte scriptversie. Er is niets gewijzigd.'}
    return $Value.Substring(0,$i)+$New+$Value.Substring($i+$Old.Length)
}
$alreadyFixed=$source.Contains('[IO.FileMode]::OpenOrCreate') -and $source.Contains("BACKUP_ALREADY_RUNNING") -and -not $source.Contains('Remove-Item -LiteralPath $lockPath')
if($alreadyFixed){$patched=$source}
else {
    $patched=Replace-ExactlyOnce $source $oldLock $newLock
    $patched=Replace-ExactlyOnce $patched $oldError $newError
    # Indent the existing report block within a nested try/finally.
    $start=$patched.IndexOf($finallyAnchor,[StringComparison]::Ordinal)
    if($start -lt 0){throw 'Rapportageblok niet herkend.'}
    $bodyStart=$start+('} finally {'+"`n").Length
    $end=$patched.IndexOf($oldCleanup,$bodyStart,[StringComparison]::Ordinal)
    if($end -lt 0){throw 'Oude lockopruiming niet herkend.'}
    $body=$patched.Substring($bodyStart,$end-$bodyStart)
    $body=[regex]::Replace($body,'(?m)^(?=.)','    ')
    $patched=$patched.Substring(0,$bodyStart)+"    try {`n"+$body+"    } finally {`n"+'        if($null -ne $lock){$lock.Dispose()}'+"`n    }"+$patched.Substring($end+$oldCleanup.Length)
}
$tokens=$null;$parseErrors=$null
$null=[System.Management.Automation.Language.Parser]::ParseInput($patched,[ref]$tokens,[ref]$parseErrors)
if(@($parseErrors).Count -ne 0){throw 'Syntaxcontrole mislukt; geen wijziging.'}
if(-not $Apply){
    Write-Output 'Diagnose gereed. Er is niets gewijzigd. Gebruik -Apply -RunBackup om de correctie te installeren en een echte Hourly-back-up te proberen.'
    return
}

# Test Windows lock semantics in a private, newly created temporary directory.
$testDir=Join-Path ([IO.Path]::GetTempPath()) ('horeca-lock-test-'+[Guid]::NewGuid().ToString('N'))
[IO.Directory]::CreateDirectory($testDir)|Out-Null
$testLock=Join-Path $testDir 'test.lock'
$a=$null;$b=$null
try{
    [IO.File]::WriteAllText($testLock,'stale')
    $a=[IO.File]::Open($testLock,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::Write,[IO.FileShare]::None)
    $blocked=$false
    try{$b=[IO.File]::Open($testLock,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::Write,[IO.FileShare]::None)}catch{$blocked=$true}
    if(-not $blocked){throw 'Exclusiviteitstest mislukt.'}
    $a.Dispose();$a=$null
    $b=[IO.File]::Open($testLock,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::Write,[IO.FileShare]::None)
    $b.Dispose();$b=$null
}finally{
    if($null -ne $a){$a.Dispose()}
    if($null -ne $b){$b.Dispose()}
    Remove-Item -LiteralPath $testDir -Recurse -Force
}
Write-Output 'Windows-vergrendeling getest.'

# Acquire the real exclusive handle. If another backup is running, fail safely.
$handle=$null;$tempFile=$null
try{
    $handle=[IO.File]::Open($lockPath,[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::Write,[IO.FileShare]::None)
    $current=[IO.File]::ReadAllText($runner).Replace("`r`n","`n")
    if($current -cne $source){throw 'Runner is ondertussen gewijzigd; afgebroken.'}
    if(-not $alreadyFixed){
        $versionDir=Join-Path $privateDir ('runner-versions/'+[DateTime]::UtcNow.ToString('yyyyMMddTHHmmssZ')+'-'+[Guid]::NewGuid().ToString('N').Substring(0,8))
        [IO.Directory]::CreateDirectory($versionDir)|Out-Null
        $before=Join-Path $versionDir 'Run-HorecaBackup.before.ps1'
        $after=Join-Path $versionDir 'Run-HorecaBackup.after.ps1'
        [IO.File]::Copy($runner,$before,$false)
        $beforeHash=(Get-FileHash -LiteralPath $before -Algorithm SHA256).Hash
        if($beforeHash -cne (Get-FileHash -LiteralPath $runner -Algorithm SHA256).Hash){throw 'Oude broncodekopie kon niet worden gecontroleerd.'}
        $tempFile=Join-Path ([IO.Path]::GetDirectoryName($runner)) ('.horeca-runner-'+[Guid]::NewGuid().ToString('N')+'.tmp')
        [IO.File]::WriteAllText($tempFile,$patched,[Text.UTF8Encoding]::new($true))
        [IO.File]::Copy($tempFile,$after,$false)
        $afterHash=(Get-FileHash -LiteralPath $after -Algorithm SHA256).Hash
        [ordered]@{date=[DateTime]::UtcNow.ToString('o');change='Persistent exclusive backup lock';beforeSHA256=$beforeHash;afterSHA256=$afterHash;status='prepared'}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $versionDir 'manifest.json') -Encoding utf8
        [IO.File]::Replace($tempFile,$runner,$null)
        $tempFile=$null
        if($afterHash -cne (Get-FileHash -LiteralPath $runner -Algorithm SHA256).Hash){throw 'Hash van geïnstalleerde runner komt niet overeen.'}
        [ordered]@{date=[DateTime]::UtcNow.ToString('o');change='Persistent exclusive backup lock';beforeSHA256=$beforeHash;afterSHA256=$afterHash;status='installed'}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $versionDir 'manifest.json') -Encoding utf8
        Write-Output 'Runner gecorrigeerd. Oude en nieuwe versies met SHA-256 opgeslagen in de lokale private back-upmap.'
    }else{Write-Output 'De lockcorrectie was al aanwezig.'}
}finally{
    if($null -ne $handle){$handle.Dispose()}
    if($null -ne $tempFile -and (Test-Path -LiteralPath $tempFile)){Remove-Item -LiteralPath $tempFile -Force}
}
if($RunBackup){
    Write-Output 'Start bestaande Hourly-back-up. Een geslaagde export is nog geen volledig herstelbewijs.'
    & $runner -Mode Hourly
}
