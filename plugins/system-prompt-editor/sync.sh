#!/bin/sh
# ./sync.sh pull — забрать обновления апстрима; ./sync.sh push — запушить в main монрепо
set -e
cd "$(dirname "$0")"
case "${1:-pull}" in
pull)
  git fetch -q origin main
  git read-tree origin/main:plugins/system-prompt-editor
  git checkout-index -a -f
  git add -A
  if git diff --cached --quiet; then echo "уже актуально"; else git commit -qm "sync: апстрим plugins/system-prompt-editor"; echo "обновлено"; fi
  ;;
push)
  git fetch -q origin main
  git checkout -q -B push-tmp origin/main
  git clean -fdq
  rm -rf plugins/system-prompt-editor && mkdir -p plugins/system-prompt-editor
  # На push-tmp HEAD — монорепо; архивируем локальную плоскую папку из ветки main
  git archive main | tar -x -C plugins/system-prompt-editor
  git add plugins/system-prompt-editor
  if git diff --cached --quiet; then echo "нечего пушить"; else
    git commit -qm "sync:  из локальной папки"; git push -q origin push-tmp:main; echo "запушено"; fi
  git checkout -q main && git branch -q -D push-tmp
  ;;
*) echo "использование: ./sync.sh [pull|push]"; exit 1;;
esac
