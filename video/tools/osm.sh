#!/bin/bash
# Jaringan jalan OpenStreetMap (ODbL) untuk tekstur cahaya kota
BB="-8.52,112.32,-7.22,113.62"
q(){ for h in overpass-api.de overpass.kumi.systems; do curl -s -m 280 -A "edu-map" -o "$2" -w "$h $2 %{http_code} %{size_download}\n" --data-urlencode "data=$1" "https://$h/api/interpreter"; python3 -c "import json,sys;d=json.load(open('$2'));print(len(d['elements']));sys.exit(0 if d['elements'] else 1)" && break; done; }
q "[out:json][timeout:250];way[highway~'^(motorway|trunk|primary|secondary|tertiary)$']($BB);out geom qt;" data/roads-major.json &
q "[out:json][timeout:250];(way[natural=water][name~'Ranu',i](-8.2,112.8,-7.9,113.1);relation[natural=water][name~'Ranu',i](-8.2,112.8,-7.9,113.1););out geom qt;" data/lakes.json &
wait
