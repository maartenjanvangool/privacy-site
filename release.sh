#!/bin/bash
set -euo pipefail

yarn build

echo "User-agent: *
Disallow:" > out/robots.txt
