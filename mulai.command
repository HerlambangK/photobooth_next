#!/bin/bash
# Pratinjau lokal di Mac memakai server bawaan macOS. Di GitHub Pages berkas ini tidak dipakai.
cd "$(dirname "$0")"
(sleep 1 && open "http://localhost:5178") &
ruby -run -e httpd . -p 5178 -b 127.0.0.1
