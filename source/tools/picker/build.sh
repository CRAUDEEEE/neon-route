#!/bin/sh
# builds "Neon Route Tools.exe" (needs mingw-w64)
set -e; cd "$(dirname "$0")"
x86_64-w64-mingw32-windres picker.rc -O coff -o picker.res
x86_64-w64-mingw32-gcc -Os -s -municode -mwindows -o "Neon Route Tools.exe" picker.c picker.res -lshell32 -luser32 -lgdi32 -lcomctl32
