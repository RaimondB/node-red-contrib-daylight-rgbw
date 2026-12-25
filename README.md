# Daylight RGBW node for Node-Red

Makes your RGB(W) controllable lights or ledstrips follow the sun color and a warm color at night. Also offers color animations (Disco & Rainbow)

## Daylight RGBW Control Node-RED Node

[![NPM Version](https://img.shields.io/npm/v/node-red-contrib-daylight-rgbw)](https://www.npmjs.com/package/node-red-contrib-daylight-rgbw)
[![NPM Download](https://img.shields.io/npm/dm/node-red-contrib-daylight-rgbw)](https://npmjs.org/package/node-red-contrib-daylight-rgbw)
[![Build Status](https://github.com/RaimondB/node-red-contrib-daylight-rgbw/actions/workflows/npm-ci.yml/badge.svg)](https://github.com/RaimondB/node-red-contrib-daylight-rgbw/actions/workflows/npm-ci.yml)
[![Known Vulnerabilities](https://snyk.io/test/github/RaimondB/node-red-contrib-daylight-rgbw/badge.svg?targetFile=package.json)](https://snyk.io/test/github/RaimondB/node-red-contrib-daylight-rgbw?targetFile=package.json)
[![semantic-release](https://img.shields.io/badge/%20%20%F0%9F%93%A6%F0%9F%9A%80-semantic--release-e10079.svg)](https://github.com/semantic-release/semantic-release)

This node offers the possibility to control the color of a RGBW ledstrip according to the time of day.
This is done by calculating the angle of the sun with the horizon and project that on a color temperature scale.
Therefore it is important to correctly configure your longitude and lattitude.

Typically you choose a color tempurature of around 1000K for sunrise/sunset (sun at horizon) and a color temperature around 5500K for the highest point of the sun.

But to tune it for your specific RGBW source you can tune these settings in the configuration.
The white level is kept constant (for now) and can be configured too.

When the item is switched off, it will still update the RGBW colors, so that when the light source is switched on it will drectly be set to the correct colors.

The typical setup is shown below:
![alt text](https://raw.githubusercontent.com/RaimondB/node-red-contrib-daylight-rgbw/master/images/daylight-flow.PNG "Example flow")

Also see this link for an [importable version of the example](https://raw.githubusercontent.com/RaimondB/node-red-contrib-daylight-rgbw/master/examples/daylight-flow-basic.json).

Note: **Requires Node-RED 4 or later on Node.js 22 or later.** This node supports the Node-RED majors that are still active or in maintenance (see the [Node-RED release plan](https://nodered.org/about/releases/)) and the Node.js LTS versions that are not end-of-life. Dropping support for an older version is released as a new major version. CI tests the minimum versions on every pull request. See [CONTRIBUTING.md](CONTRIBUTING.md) for the full policy.

This example follows the rules below:

### Have an external node to provide the current timestamp

For instance the Inject Node offers this.
Choose to provide the timestamp by interval to determine how often the colors will be updated.

### Have your RGB(W) node status attached to the input to provide ON or OFF

This way you prevent the light source to come on each time when the colors are updated.
This node is optimized to work directly with OpenHab2 nodes, but will work with any node as long as the topic is set to _item-switch_.

### Choose your output
  
You can output RGBW separate components (port 1,2,3,4) and/or make use of the colorTemp output (port 5)

### Have your RGB(W) dimmer controls for the color channels connected to port 1,2,3,4

The current implementation will output percentages. If you need a range 0-255 you need to rescale.
You do not need to use port 4 if you do not have a White channel.

### Have your Kelvin or Mired compatible color control connected to port 5

The result will internally be caculated in Kelvin.

## Animation RGBW Control Node

A second node within this package offers RGB animations. Currently 2 modes exist: disco (random colors) and rainbow (walking all possible colors)

- **Start:** send the node any message, for instance from an Inject node.
- **Stop:** send a message with the text `STOP` as payload. All four outputs then go to 0.

See the [importable example](https://raw.githubusercontent.com/RaimondB/node-red-contrib-daylight-rgbw/master/examples/animate-flow-basic.json) with a start and a stop button, also under **Import → Examples** in Node-RED.

## Logging

Both nodes write their details, like the sun position, at log level _debug_. To see them, set the console [logging level](https://nodered.org/docs/user-guide/runtime/logging) to `debug` in your `settings.js`.

## Installation

First go to your .node-red directory, then run the command below (or just install from the palette manager)

```shell
npm install node-red-contrib-daylight-rgbw
```
