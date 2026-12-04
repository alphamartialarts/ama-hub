#!/bin/sh
# Give app files a new version so phones and browsers load the newest code.
V=$(date +%s)
sed -i -E "s#(href=\"style.css)(\?v=[0-9]+)?\"#\1?v=$V\"#; s#(src=\"app.js)(\?v=[0-9]+)?\"#\1?v=$V\"#; s#(<meta name=\"ama-v\" content=\")[0-9]*#\1$V#" index.html
sed -i -E "s#(href=\"portal.css)(\?v=[0-9]+)?\"#\1?v=$V\"#; s#(src=\"portal.js)(\?v=[0-9]+)?\"#\1?v=$V\"#" portal.html
echo "$V" > version.txt
