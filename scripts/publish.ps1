# 未济 · 发布助手
# 把项目从 OneDrive 工作区复制到 C:dev，初始化 git 并提交。
# 用法（在普通 PowerShell 里运行，不要在 DSH 沙箱里运行）：
#   pwsh -File scripts/publish.ps1 -RepoUrl https://github.com/ZJ929-max/weiji.git
#   cd C:devweiji
#   git push -u origin main
#
# 如果想在第一次就推送：
#   pwsh -File scripts/publish.ps1 -RepoUrl https://github.com/ZJ929-max/weiji.git -Push

param(
  [string]$RepoUrl = "https://github.com/ZJ929-max/weiji.git",
  [string]$Target = "C:\dev\weiji",
  [switch]$Push
)

$ErrorActionPreference = "Stop"
$Source = Split-Path -Parent $PSScriptRoot

if (-not (Test-Path $Source)) { throw "找不到源目录：$Source" }

if (Test-Path $Target) {
  $existing = Get-ChildItem -Force $Target | Measure-Object
  if ($existing.Count -gt 0) {
    throw "目标目录非空：$Target。请换一个目录，或先手动清理。"
  }
} else {
  New-Item -ItemType Directory -Path $Target | Out-Null
}

Write-Host "复制 $Source → $Target ..."
$robocopy = (Get-Command robocopy -ErrorAction SilentlyContinue).Source
if (-not $robocopy) { throw "找不到 robocopy。" }
$copy = Start-Process -FilePath $robocopy -ArgumentList @($Source, $Target, "/E", "/XD", ".git", "/XF", ".shot.cmd") -Wait -PassThru -NoNewWindow
if ($copy.ExitCode -ge 8) { throw "robocopy 失败，退出码 $($copy.ExitCode)" }

$git = (Get-Command git -ErrorAction SilentlyContinue).Source
if (-not $git) { $git = "C:\dev\tools\mingit\cmd\git.exe" }
if (-not (Test-Path $git)) { throw "找不到 git。请先安装 Git for Windows。" }

Push-Location $Target
try {
  & $git init
  & $git add -A
  & $git -c user.name="ZJ929-max" -c user.email="298210313+ZJ929-max@users.noreply.github.com" commit -m "未济 v0.2：把第二批想法也交出去"
  & $git branch -M main
  & $git remote remove origin 2>$null
  & $git remote add origin $RepoUrl

  Write-Host ""
  Write-Host "本地提交完成：$Target"
  Write-Host "仓库地址：$RepoUrl"

  if ($Push) {
    & $git push -u origin main
  } else {
    Write-Host ""
    Write-Host "下一步："
    Write-Host "  1. 确认 GitHub 上已经创建同名 public 仓库；"
    Write-Host "  2. cd $Target"
    Write-Host "  3. git push -u origin main"
  }
} finally {
  Pop-Location
}
