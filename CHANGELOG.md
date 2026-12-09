# Changelog

## octarail 0.3.1

- Claude Code: the server always uses the general address `https://mcp.octarail.com/`; the option `customer` is removed. The Claude desktop app checks a plugin server's address without filling in plugin options, so sign-in there failed with any `customer`.
- People in several customers add each customer as its own server and turn off the plugin's server.

## octarail 0.3.0

- First release from this repository.
- Claude Code: the option `customer` sets the server address to `https://mcp.octarail.com/<customer>`; empty uses the general address.
