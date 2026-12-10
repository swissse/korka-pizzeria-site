#!/bin/sh
set -eu

site_dir="_site"
rm -rf "$site_dir"
mkdir -p "$site_dir"

cp ./*.html ./*.css ./*.js ./*.svg "$site_dir/"
cp -R assets "$site_dir/assets"

printf 'Static site prepared in %s\n' "$site_dir"
