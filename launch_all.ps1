#!/usr/bin/env pwsh
# =============================================================================
# LAUNCHER: All Local Software (PowerShell)
# =============================================================================
# Starts all local servers and services simultaneously
# =============================================================================

$ErrorActionPreference = "Stop"

Write-Host "=============================================================================`n🚀 Starting All Local Software`n============================================================================="

$scriptPath = Split-Path -Parent -Path $MyInvocation.MyCommand.Path
$projects = @(
    @{
        Name = "Mission Control"
        Path = "C:\Users\Zeus2\clawd\mission-control"
        Url  = "http://localhost:3000"
        Desc = "Task Board, Briefs Portal, Briefs Archive"
    },
    @{
        Name = "Signal Inbox"
        Path = "C:\Users\Zeus2\clawd\signal-inbox"
        Url  = "http://localhost:3001"
        Desc = "Signal message inbox and archive"
    }
)

foreach ($project in $projects) {
    Write-Host "`n📋 Starting $($project.Name) ($($project.Url))..."
    $proc = Start-Process -FilePath "cmd" -ArgumentList "/c", "cd /d `"$($project.Path)`" && node server.js" -WindowStyle Normal -PassThru
    Write-Host "   ✓ $($project.Name) PID: $($proc.Id)"
}

Start-Sleep -Seconds 3

Write-Host "`n=============================================================================`n✅ All servers started!`n============================================================================="
Write-Host "`n📋 Mission Control: http://localhost:3000"
Write-Host "   - Task Board: index.html"
Write-Host "   - Briefs Portal: index-briefs.html"
Write-Host "   - Briefs Archive: briefs-archive.html"
Write-Host "`n📬 Signal Inbox: http://localhost:3001"
Write-Host "   - Inbox: index.html"
Write-Host "   - Archive: archive.html"
Write-Host "`n💡 To stop all servers, close the command windows or use: Stop-Process -Id (Get-Process -Name node).Id"
Write-Host "=============================================================================`n"

