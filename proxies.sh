#!/bin/bash

# Path to the JSON file
json_file="proxies.json"
good_json_file="good.json"

# URL to test
test_url="https://httpbin.org/ip"

# Timeout (in seconds)
timeout=5

# Initialize the good.json file
echo "[]" > "$good_json_file"

# Read proxies from JSON file and loop through them
jq -c '.[]' "$json_file" | while read -r proxy; do
  ip=$(echo "$proxy" | jq -r '.ip')
  port=$(echo "$proxy" | jq -r '.port' | tr -d '\r')
  protocol=$(echo "$proxy" | jq -r '.protocol' | tr '[:upper:]' '[:lower:]')
  
  proxy_url="${protocol}://${ip}:${port}"
  echo "Testing proxy $proxy_url"
  
  response=$(curl -s -x "$proxy_url" --max-time "$timeout" "$test_url")
  
  if [ $? -eq 0 ]; then
    echo "Proxy $proxy_url is working. Response: $response"
    
    # Append the working proxy to good.json
    echo "$proxy" | jq '.' >> "$good_json_file"
  else
    echo "Proxy $proxy_url failed."
  fi
  echo ""
done
