@echo off
setlocal
if not defined JAVA_HOME (
  if exist "C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot" (
    set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot"
  )
)
if exist "C:\Users\Client\.tools\apache-maven-3.9.9\bin\mvn.cmd" (
  call "C:\Users\Client\.tools\apache-maven-3.9.9\bin\mvn.cmd" %*
  exit /b %ERRORLEVEL%
)
mvn %*
