# go.sh ROM OUT name=lenM@sec:key,... : start the saved game (at 800M steps) and branch. times in M steps
R=$1;O=$2;shift 2;rm -rf $O $O.log ${O}_*; B="$(python3 seq.py 320 1 B),$(python3 seq.py 410 40 'B*9')"
FROM=9999999999 EVERY=${EVERY:-10000000} FORKAT=${FORKAT:-800000000} KEY=5AAF34FB timeout 280 /tmp/claude-0/-home-user/7f3ac21b-a34b-573d-9291-f22cd3c7d784/scratchpad/headless/target/release/examples/para "$R" "$B" "$O" 99999999999 "$@" > $O.log 2>&1
