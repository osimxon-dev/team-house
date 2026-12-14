; Always install for the current user, into %LOCALAPPDATA%\Programs\TeamHouse: no "all users" page, no admin prompt.
; `teamhouse open` looks exactly there.
!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend
