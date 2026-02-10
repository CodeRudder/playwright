#!/usr/bin/env node
/**
 * Playwright MCP Server Entry Point (Development)
 *
 * This script provides a standalone entry point for the Playwright MCP server
 * during local development. It mimics the behavior of the @playwright/mcp package.
 */

const { program } = require('playwright-core/lib/utilsBundle');
const { decorateCommand } = require('./lib/mcp/program');
const packageJSON = require('./package.json');

const p = program
  .version('Version ' + packageJSON.version + ' (dev)')
  .name('Playwright MCP (Development)');

decorateCommand(p, packageJSON.version);

void program.parseAsync(process.argv);
